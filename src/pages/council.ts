import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/council.css';
import { initNavigation } from '@/components/navigation';
import { initFooter } from '@/components/footer';
import { createPartyCard, createPartyChip } from '@/components/partyCard';
import { updateActionButtons } from '@/components/actionButtons';
import { celebrateWithConfetti } from '@/components/confetti';
import { fetchCouncilData } from '@/utils/councilData';
import {
    deleteCoalitionPreset,
    getDefaultCoalitionPresets,
    getCoalitionPreset,
    readCoalitionPresets,
    upsertCoalitionPreset,
    type CoalitionPreset,
} from '@/utils/presets';
import {
    applyInitialCardSelection,
    clearAllPartyCards,
    createPartyIndex,
    getSeatsForPartyNames,
    selectAllPartyCards,
} from '@/utils/partyState';
import { URL_PARAM } from '@/config/urlParams';
import {
    getOptionalByDataAttribute,
    getOptionalElement,
    getRequiredElement,
} from '@/utils/dom';
import {
    getSearchParams,
    readListParam,
    replaceSearchParams,
    writeListParam,
} from '@/utils/urlState';
import type { Party } from '@/types';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();

    const partyGrid = getRequiredElement<HTMLDivElement>('partyGrid');
    const progressBar = getRequiredElement<HTMLDivElement>('progressBar');
    const votesForLabel = getRequiredElement<HTMLElement>('votesFor');
    const votesAgainstLabel = getRequiredElement<HTMLElement>('votesAgainst');
    const totalVotesFor = getRequiredElement<HTMLElement>('totalVotesFor');
    const totalVotesAgainst = getRequiredElement<HTMLElement>('totalVotesAgainst');
    const majorityStatus = getRequiredElement<HTMLElement>('majorityStatus');
    const selectedPartyTags = getRequiredElement<HTMLElement>('selectedPartyTags');
    const selectAllBtn = getRequiredElement<HTMLButtonElement>('selectAllBtn');
    const clearAllBtn = getRequiredElement<HTMLButtonElement>('clearAllBtn');
    const totalSeatsEl = getRequiredElement<HTMLElement>('totalSeats');
    const majorityThresholdEl = getRequiredElement<HTMLElement>('majorityThreshold');
    const requiredVotesEl = getRequiredElement<HTMLElement>('requiredVotes');
    const shareLinkActions = getRequiredElement<HTMLDivElement>('shareLinkActions');
    const presetNameInput = getRequiredElement<HTMLInputElement>('presetNameInput');
    const savePresetBtn = getRequiredElement<HTMLButtonElement>('savePresetBtn');
    const presetSelect = getRequiredElement<HTMLSelectElement>('presetSelect');
    const loadPresetBtn = getRequiredElement<HTMLButtonElement>('loadPresetBtn');
    const deletePresetBtn = getRequiredElement<HTMLButtonElement>('deletePresetBtn');
    const presetStatus = getRequiredElement<HTMLParagraphElement>('presetStatus');
    const copyCoalitionLinkBtn = getRequiredElement<HTMLButtonElement>('copyCoalitionLinkBtn');
    const copyCoalitionLinkStatus = getRequiredElement<HTMLSpanElement>('copyCoalitionLinkStatus');
    const councilTitle = getOptionalElement<HTMLElement>('councilTitle');
    const councilHeading = getOptionalElement<HTMLElement>('councilHeading');
    const councilDescription = getOptionalElement<HTMLElement>('councilDescription');
    const constellationsLink = getOptionalElement<HTMLAnchorElement>('constellationsLink');

    const selectedParties = new Set<string>();
    const initialSelectedFromUrl = new Set(readListParam(URL_PARAM.parties));
    let parties: Party[] = [];
    let partyIndex = createPartyIndex([]);
    let totalSeats = 0;
    let majorityThreshold = 0;
    let hadMajority = false;
    let copyStatusTimeoutId: number | undefined;
    let presetStatusTimeoutId: number | undefined;
    let currentPresetScope = '';
    let defaultPresets: CoalitionPreset[] = [];

    function setCopyStatus(message: string): void {
        if (copyStatusTimeoutId !== undefined) {
            window.clearTimeout(copyStatusTimeoutId);
            copyStatusTimeoutId = undefined;
        }

        copyCoalitionLinkStatus.textContent = message;

        if (message) {
            copyStatusTimeoutId = window.setTimeout(() => {
                copyCoalitionLinkStatus.textContent = '';
                copyStatusTimeoutId = undefined;
            }, 2000);
        }
    }

    function setPresetStatus(message: string): void {
        if (presetStatusTimeoutId !== undefined) {
            window.clearTimeout(presetStatusTimeoutId);
            presetStatusTimeoutId = undefined;
        }

        presetStatus.textContent = message;

        if (message) {
            presetStatusTimeoutId = window.setTimeout(() => {
                presetStatus.textContent = '';
                presetStatusTimeoutId = undefined;
            }, 2500);
        }
    }

    function getShareUrl(): string {
        return window.location.href;
    }

    function updateUrlState(): void {
        const params = getSearchParams();
        writeListParam(params, URL_PARAM.parties, Array.from(selectedParties));
        replaceSearchParams(params);
    }

    function applyInitialSelectionFromUrl(): void {
        if (initialSelectedFromUrl.size === 0) return;

        applyInitialCardSelection(initialSelectedFromUrl, selectedParties, partyIndex.validNames, 'name');
    }

    function syncSelectedCardsToState(): void {
        document.querySelectorAll('.party-card').forEach((card) => {
            const element = card as HTMLElement;
            const partyName = element.dataset.name;
            if (!partyName) return;

            element.classList.toggle('selected', selectedParties.has(partyName));
        });
    }

    function populatePresetSelect(): void {
        presetSelect.innerHTML = '';

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Velg preset…';
        presetSelect.appendChild(placeholder);

        const appendPresetOptions = (
            label: string,
            presets: CoalitionPreset[],
            valuePrefix: string,
        ): void => {
            if (presets.length === 0) return;

            const group = document.createElement('optgroup');
            group.label = label;

            presets.forEach((preset) => {
                const option = document.createElement('option');
                option.value = `${valuePrefix}:${preset.name}`;
                option.textContent = `${preset.name} (${preset.parties.length})`;
                group.appendChild(option);
            });

            presetSelect.appendChild(group);
        };

        appendPresetOptions('Standardpresets', defaultPresets, 'default');

        if (!currentPresetScope) return;

        const customPresets = readCoalitionPresets(currentPresetScope).filter((preset) =>
            !defaultPresets.some((defaultPreset) => defaultPreset.name === preset.name),
        );
        appendPresetOptions('Mine presets', customPresets, 'custom');
    }

    function resolvePresetFromSelectionValue(selectionValue: string): CoalitionPreset | null {
        if (!selectionValue) return null;

        const [kind, ...nameParts] = selectionValue.split(':');
        const presetName = nameParts.join(':').trim();
        if (!presetName) return null;

        if (kind === 'default') {
            return defaultPresets.find((preset) => preset.name === presetName) ?? null;
        }

        if (kind === 'custom' && currentPresetScope) {
            return getCoalitionPreset(currentPresetScope, presetName);
        }

        return null;
    }

    function applyPresetParties(partyNames: string[]): void {
        selectedParties.clear();
        partyNames.forEach((partyName) => {
            if (partyIndex.validNames.has(partyName)) {
                selectedParties.add(partyName);
            }
        });

        syncSelectedCardsToState();
        updateResults();
    }

    function toggleParty(partyName: string): void {
        if (selectedParties.has(partyName)) {
            selectedParties.delete(partyName);
        } else {
            selectedParties.add(partyName);
        }

        const card = getOptionalByDataAttribute<HTMLElement>('name', partyName);
        if (card) {
            card.classList.toggle('selected');
        }

        updateResults();
    }

    function renderCards(): void {
        partyGrid.innerHTML = '';
        parties.forEach((party) => {
            const card = createPartyCard(
                party,
                () => toggleParty(party.name),
                'name',
            );
            partyGrid.appendChild(card);
        });
    }

    function updateResults(): void {
        const selectedArray = Array.from(selectedParties);
        const votesFor = getSeatsForPartyNames(selectedArray, partyIndex.seatsByName);

        const votesAgainst = totalSeats - votesFor;
        const percent = totalSeats > 0 ? (votesFor / totalSeats) * 100 : 0;

        progressBar.style.width = `${percent}%`;
        votesForLabel.textContent = String(votesFor);
        votesAgainstLabel.textContent = String(votesAgainst);
        totalVotesFor.textContent = String(votesFor);
        totalVotesAgainst.textContent = String(votesAgainst);

        const hasMajority = votesFor >= majorityThreshold;

        if (hasMajority) {
            majorityStatus.textContent = `Flertall (${votesFor} av ${totalSeats} seter)`;
            majorityStatus.classList.remove('no-majority');
            majorityStatus.classList.add('has-majority');
            progressBar.classList.add('majority');
        } else {
            majorityStatus.textContent = `Mangler ${Math.max(majorityThreshold - votesFor, 0)} seter for flertall`;
            majorityStatus.classList.remove('has-majority');
            majorityStatus.classList.add('no-majority');
            progressBar.classList.remove('majority');
        }

        if (hasMajority && !hadMajority) {
            celebrateWithConfetti();
        }
        hadMajority = hasMajority;

        renderSelectedParties(selectedArray);
        updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
        updateUrlState();
        shareLinkActions.hidden = selectedParties.size === 0;

        if (selectedParties.size === 0) {
            setCopyStatus('');
        }

        if (constellationsLink) {
            const url = new URL(`party-constellations.html`, window.location.href);
            const currentParams = getSearchParams();
            const councilId = currentParams.get(URL_PARAM.council);
            if (councilId) {
                url.searchParams.set(URL_PARAM.council, councilId);
            }

            writeListParam(url.searchParams, URL_PARAM.parties, Array.from(selectedParties));
            constellationsLink.href = `${url.pathname}${url.search}`;
        }
    }

    function renderSelectedParties(selectedArray: string[]): void {
        selectedPartyTags.innerHTML = '';

        parties.forEach((party) => {
            const isSelected = selectedArray.includes(party.name);
            const chip = createPartyChip(party, isSelected, () => toggleParty(party.name));
            selectedPartyTags.appendChild(chip);
        });
    }

    selectAllBtn.addEventListener('click', () => {
        selectAllPartyCards(selectedParties, 'name');
        updateResults();
    });

    clearAllBtn.addEventListener('click', () => {
        clearAllPartyCards(selectedParties);
        updateResults();
    });

    copyCoalitionLinkBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(getShareUrl());
            setCopyStatus('Lenke kopiert');
        } catch {
            setCopyStatus('Kunne ikke kopiere lenke');
        }
    });

    savePresetBtn.addEventListener('click', () => {
        if (!currentPresetScope) return;

        const name = presetNameInput.value.trim();
        if (!name) {
            setPresetStatus('Skriv inn et navn for preset.');
            return;
        }

        if (selectedParties.size === 0) {
            setPresetStatus('Velg minst ett parti før du lagrer.');
            return;
        }

        upsertCoalitionPreset(currentPresetScope, name, Array.from(selectedParties));
        presetNameInput.value = '';
        populatePresetSelect();
        presetSelect.value = `custom:${name}`;
        setPresetStatus('Preset lagret.');
    });

    loadPresetBtn.addEventListener('click', () => {
        if (!currentPresetScope) return;

        const preset = resolvePresetFromSelectionValue(presetSelect.value);
        if (!preset) {
            setPresetStatus('Velg en preset først.');
            return;
        }

        applyPresetParties(preset.parties);
        setPresetStatus('Preset lastet inn.');
    });

    deletePresetBtn.addEventListener('click', () => {
        if (!currentPresetScope) return;

        const selectedValue = presetSelect.value;
        if (!selectedValue) {
            setPresetStatus('Velg en preset å slette.');
            return;
        }

        if (selectedValue.startsWith('default:')) {
            setPresetStatus('Standardpresets kan ikke slettes.');
            return;
        }

        const presetName = selectedValue.replace(/^custom:/, '').trim();

        deleteCoalitionPreset(currentPresetScope, presetName);
        populatePresetSelect();
        setPresetStatus('Preset slettet.');
    });

    // Load data
    fetchCouncilData()
        .then((data) => {
            parties = data.parties;
            partyIndex = createPartyIndex(parties);
            totalSeats = data.totalSeats;
            majorityThreshold = data.majorityThreshold;
            currentPresetScope = `council:${data.council.id}`;
            defaultPresets = getDefaultCoalitionPresets(parties.map((party) => party.name));

            if (councilTitle) {
                councilTitle.textContent = data.council.display;
            }
            if (councilHeading) {
                councilHeading.textContent = data.council.display;
            }
            if (councilDescription) {
                councilDescription.textContent = `Velg partier for å analysere flertallskonstellasjoner i ${data.council.display}.`;
            }

            totalSeatsEl.textContent = String(totalSeats);
            majorityThresholdEl.textContent = String(majorityThreshold);
            requiredVotesEl.textContent = String(majorityThreshold);

            if (constellationsLink) {
                constellationsLink.href = `party-constellations.html?council=${data.council.id}`;
            }

            renderCards();
            populatePresetSelect();
            applyInitialSelectionFromUrl();
            updateResults();
        })
        .catch((error) => {
            console.error('Failed to load data:', error);
            majorityStatus.textContent = 'Klarte ikke å laste rådsdata.';
        });
});
