import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/constellations.css';
import { initNavigation } from '@/components/navigation';
import { initFooter } from '@/components/footer';
import { createPartyCard, createPartyChip, createPartyTag } from '@/components/partyCard';
import { updateActionButtons } from '@/components/actionButtons';
import { fetchCouncilData, getCouncilIdFromUrl } from '@/utils/councilData';
import { getCouncilGroups } from '@/config/councils';
import { getCombinations } from '@/utils/combinations';
import { populateCouncilSelect } from '@/utils/councilSelect';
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
    getRequiredElement,
} from '@/utils/dom';
import {
    getSearchParams,
    readFlagParam,
    readListParam,
    readParam,
    replaceSearchParams,
    writeFlagParam,
    writeListParam,
    writeOptionalParam,
} from '@/utils/urlState';
import type { Party, MajorityCombination } from '@/types';

interface KingmakerStat {
    partyName: string;
    count: number;
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();

    const partySelector = getRequiredElement<HTMLDivElement>('partySelector');
    const resultsOutput = getRequiredElement<HTMLDivElement>('resultsOutput');
    const totalSeatsEl = getRequiredElement<HTMLElement>('totalSeats');
    const majorityThresholdEl = getRequiredElement<HTMLElement>('majorityThreshold');
    const selectAllBtn = getRequiredElement<HTMLButtonElement>('selectAllBtn');
    const clearAllBtn = getRequiredElement<HTMLButtonElement>('clearAllBtn');
    const councilSelect = getRequiredElement<HTMLSelectElement>('councilSelect');
    const minimalWinningOnlyEl = getRequiredElement<HTMLInputElement>('minimalWinningOnly');
    const coalitionSizeFilterEl = getRequiredElement<HTMLSelectElement>('coalitionSizeFilter');
    const partySearchInput = getRequiredElement<HTMLInputElement>('partySearchInput');
    const lockedPartyControls = getRequiredElement<HTMLDivElement>('lockedPartyControls');
    const lockedPartyTags = getRequiredElement<HTMLDivElement>('lockedPartyTags');
    const kingmakerCard = getRequiredElement<HTMLDivElement>('kingmakerCard');
    const kingmakerSummary = getRequiredElement<HTMLParagraphElement>('kingmakerSummary');
    const kingmakerList = getRequiredElement<HTMLDivElement>('kingmakerList');
    const compareCard = getRequiredElement<HTMLDivElement>('compareCard');
    const compareSelectA = getRequiredElement<HTMLSelectElement>('compareSelectA');
    const compareSelectB = getRequiredElement<HTMLSelectElement>('compareSelectB');
    const compareOutput = getRequiredElement<HTMLDivElement>('compareOutput');

    const selectedParties = new Set<string>();
    const lockedParties = new Set<string>();
    const initialSelectedFromUrl = new Set(readListParam(URL_PARAM.parties));
    const initialLockedFromUrl = new Set(readListParam(URL_PARAM.locked));
    let parties: Party[] = [];
    let partyIndex = createPartyIndex([]);
    let majorityThreshold = 0;
    let latestMajorityCombos: MajorityCombination[] = [];

    const initialMinimal = readFlagParam(URL_PARAM.minimal);
    const initialSize = readParam(URL_PARAM.size);
    minimalWinningOnlyEl.checked = initialMinimal;
    if (initialSize && ['all', '2', '3', '4plus'].includes(initialSize)) {
        coalitionSizeFilterEl.value = initialSize;
    }

    function updateUrlState(): void {
        const params = getSearchParams();
        writeListParam(params, URL_PARAM.parties, Array.from(selectedParties));
        writeListParam(params, URL_PARAM.locked, Array.from(lockedParties));
        writeFlagParam(params, URL_PARAM.minimal, minimalWinningOnlyEl.checked);
        writeOptionalParam(
            params,
            URL_PARAM.size,
            coalitionSizeFilterEl.value !== 'all' ? coalitionSizeFilterEl.value : null,
        );
        replaceSearchParams(params);
    }

    function setResultsPlaceholder(message: string): void {
        latestMajorityCombos = [];
        kingmakerCard.hidden = true;
        compareCard.hidden = true;
        resultsOutput.innerHTML = `<p class="placeholder-text">${message}</p>`;
    }

    function applyPartySearchFilter(): void {
        const query = partySearchInput.value.trim().toLowerCase();

        document.querySelectorAll<HTMLElement>('.party-card').forEach((card) => {
            const partyName = card.dataset.partyName;
            if (!partyName) return;

            const party = partyIndex.byName.get(partyName);
            if (!party) return;

            const searchText = `${party.name} ${party.short}`.toLowerCase();
            const isVisible = !query || searchText.includes(query);
            card.hidden = !isVisible;
        });
    }

    function applyInitialSelectionFromUrl(): void {
        if (initialSelectedFromUrl.size === 0) return;

        applyInitialCardSelection(initialSelectedFromUrl, selectedParties, partyIndex.validNames, 'party-name');

        initialLockedFromUrl.forEach((partyName) => {
            if (selectedParties.has(partyName)) {
                lockedParties.add(partyName);
            }
        });
    }

    function pruneLockedParties(): void {
        Array.from(lockedParties).forEach((partyName) => {
            if (!selectedParties.has(partyName)) {
                lockedParties.delete(partyName);
            }
        });
    }

    function renderLockedParties(): void {
        lockedPartyTags.innerHTML = '';
        const selectedArray = Array.from(selectedParties);
        lockedPartyControls.hidden = selectedArray.length < 2;

        selectedArray.forEach((partyName) => {
            const party = partyIndex.byName.get(partyName);
            if (!party) return;

            const isLocked = lockedParties.has(partyName);
            const chip = createPartyChip(party, isLocked, () => {
                if (lockedParties.has(partyName)) {
                    lockedParties.delete(partyName);
                } else {
                    lockedParties.add(partyName);
                }
                updateResults();
            });

            chip.title = isLocked
                ? `Klikk for å låse opp ${party.name}`
                : `Klikk for å låse ${party.name}`;
            lockedPartyTags.appendChild(chip);
        });
    }

    const currentCouncilId = getCouncilIdFromUrl();
    populateCouncilSelect(councilSelect, getCouncilGroups(), currentCouncilId);

    function getSizeRange(): { minSize: number; maxSize?: number } {
        switch (coalitionSizeFilterEl.value) {
            case '2':
                return { minSize: 2, maxSize: 2 };
            case '3':
                return { minSize: 3, maxSize: 3 };
            case '4plus':
                return { minSize: 4 };
            default:
                return { minSize: 2 };
        }
    }

    function getSeatCountForCombo(combo: string[]): number {
        return getSeatsForPartyNames(combo, partyIndex.seatsByName);
    }

    function isMinimalWinning(combo: string[], seatCount: number): boolean {
        if (seatCount < majorityThreshold) {
            return false;
        }

        return combo.every((partyName) => {
            const reducedCombo = combo.filter((name) => name !== partyName);
            return getSeatCountForCombo(reducedCombo) < majorityThreshold;
        });
    }

    councilSelect.addEventListener('change', () => {
        const url = new URL(window.location.href);
        url.searchParams.set(URL_PARAM.council, councilSelect.value);
        url.searchParams.delete(URL_PARAM.parties);
        window.location.href = url.toString();
    });

    function toggleParty(partyName: string, card: HTMLDivElement): void {
        if (selectedParties.has(partyName)) {
            selectedParties.delete(partyName);
            lockedParties.delete(partyName);
            card.classList.remove('selected');
        } else {
            selectedParties.add(partyName);
            card.classList.add('selected');
        }
        updateResults();
    }

    function renderCards(): void {
        partySelector.innerHTML = '';
        parties.forEach((party) => {
            const card = createPartyCard(
                party,
                (c) => toggleParty(party.name, c),
                'partyName',
            );
            partySelector.appendChild(card);
        });

        applyPartySearchFilter();
    }

    function calculateKingmakerStats(combos: MajorityCombination[]): KingmakerStat[] {
        const counts = new Map<string, number>();

        combos.forEach((item) => {
            item.combo.forEach((partyName) => {
                const seats = partyIndex.seatsByName.get(partyName) ?? 0;
                const withoutPartySeats = item.seatCount - seats;
                if (withoutPartySeats < majorityThreshold) {
                    counts.set(partyName, (counts.get(partyName) ?? 0) + 1);
                }
            });
        });

        return Array.from(counts.entries())
            .map(([partyName, count]) => ({ partyName, count }))
            .sort((a, b) => b.count - a.count);
    }

    function renderKingmaker(combos: MajorityCombination[]): void {
        const stats = calculateKingmakerStats(combos);
        if (stats.length === 0) {
            kingmakerCard.hidden = true;
            return;
        }

        const top = stats[0];
        kingmakerSummary.textContent = `${top.partyName} er avgjørende i ${top.count} flertallskombinasjoner.`;

        kingmakerList.innerHTML = '';
        stats.slice(0, 5).forEach((item) => {
            const row = document.createElement('div');
            row.className = 'kingmaker-row';
            row.textContent = `${item.partyName}: ${item.count}`;
            kingmakerList.appendChild(row);
        });

        kingmakerCard.hidden = false;
    }

    function getComboKey(combo: string[]): string {
        return combo.join('|');
    }

    function getComboLabel(item: MajorityCombination): string {
        return `${item.combo.join(' + ')} (${item.seatCount})`;
    }

    function renderCompareOutput(): void {
        const keyA = compareSelectA.value;
        const keyB = compareSelectB.value;

        const comboA = latestMajorityCombos.find((item) => getComboKey(item.combo) === keyA);
        const comboB = latestMajorityCombos.find((item) => getComboKey(item.combo) === keyB);

        if (!comboA || !comboB) {
            compareOutput.textContent = 'Velg to koalisjoner for å se forskjeller.';
            return;
        }

        const onlyA = comboA.combo.filter((party) => !comboB.combo.includes(party));
        const onlyB = comboB.combo.filter((party) => !comboA.combo.includes(party));
        const seatDiff = comboA.seatCount - comboB.seatCount;

        const lines = [
            `A: ${comboA.seatCount} seter`,
            `B: ${comboB.seatCount} seter`,
            `Forskjell: ${seatDiff >= 0 ? '+' : ''}${seatDiff} seter`,
            `Kun i A: ${onlyA.length > 0 ? onlyA.join(', ') : 'Ingen'}`,
            `Kun i B: ${onlyB.length > 0 ? onlyB.join(', ') : 'Ingen'}`,
        ];

        compareOutput.innerHTML = lines.map((line) => `<div class="compare-line">${line}</div>`).join('');
    }

    function renderCompareControls(combos: MajorityCombination[]): void {
        compareSelectA.innerHTML = '';
        compareSelectB.innerHTML = '';

        combos.forEach((item, index) => {
            const key = getComboKey(item.combo);

            const optionA = document.createElement('option');
            optionA.value = key;
            optionA.textContent = `A${index + 1}: ${getComboLabel(item)}`;
            compareSelectA.appendChild(optionA);

            const optionB = document.createElement('option');
            optionB.value = key;
            optionB.textContent = `B${index + 1}: ${getComboLabel(item)}`;
            compareSelectB.appendChild(optionB);
        });

        if (combos.length >= 2) {
            compareSelectA.selectedIndex = 0;
            compareSelectB.selectedIndex = 1;
            compareCard.hidden = false;
            renderCompareOutput();
            return;
        }

        compareCard.hidden = true;
    }

    function updateResults(): void {
        pruneLockedParties();
        updateUrlState();
        renderLockedParties();

        if (selectedParties.size < 2) {
            setResultsPlaceholder('Velg to eller flere partier for å se flertallskombinasjoner.');
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
            return;
        }

        const partyArray = Array.from(selectedParties);
        const sizeRange = getSizeRange();
        const combinations = getCombinations(partyArray, sizeRange);

        let majorityCombos: MajorityCombination[] = combinations
            .map((combo) => {
                const seatCount = getSeatCountForCombo(combo);
                return { combo, seatCount };
            })
            .filter((item) => item.seatCount >= majorityThreshold)
            .sort((a, b) => b.seatCount - a.seatCount);

        if (minimalWinningOnlyEl.checked) {
            majorityCombos = majorityCombos.filter((item) => isMinimalWinning(item.combo, item.seatCount));
        }

        if (lockedParties.size > 0) {
            majorityCombos = majorityCombos.filter((item) =>
                Array.from(lockedParties).every((lockedParty) => item.combo.includes(lockedParty))
            );
        }

        latestMajorityCombos = majorityCombos;

        resultsOutput.innerHTML = '';

        if (majorityCombos.length === 0) {
            setResultsPlaceholder('Ingen av kombinasjonene gir flertall.');
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
            return;
        }

        renderKingmaker(majorityCombos);
        renderCompareControls(majorityCombos);

        majorityCombos.forEach((item) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'constellation-result';

            const header = document.createElement('div');
            header.className = 'constellation-header';

            item.combo.forEach((name) => {
                const party = partyIndex.byName.get(name);
                if (!party) return;
                header.appendChild(createPartyTag(party));
            });

            const seatBadge = document.createElement('div');
            seatBadge.className = 'constellation-seat-badge';
            seatBadge.innerHTML = `<strong>${item.seatCount}</strong> seter`;
            header.appendChild(seatBadge);

            const majorityLabel = document.createElement('span');
            majorityLabel.textContent = 'gir flertall';
            header.appendChild(majorityLabel);

            resultDiv.appendChild(header);
            resultsOutput.appendChild(resultDiv);
        });

        updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
    }

    selectAllBtn.addEventListener('click', () => {
        selectAllPartyCards(selectedParties, 'partyName');
        updateResults();
    });

    clearAllBtn.addEventListener('click', () => {
        clearAllPartyCards(selectedParties);
        lockedParties.clear();
        updateResults();
    });

    minimalWinningOnlyEl.addEventListener('change', updateResults);
    coalitionSizeFilterEl.addEventListener('change', updateResults);
    partySearchInput.addEventListener('input', applyPartySearchFilter);
    compareSelectA.addEventListener('change', renderCompareOutput);
    compareSelectB.addEventListener('change', renderCompareOutput);

    // Load data
    fetchCouncilData()
        .then((data) => {
            parties = data.parties;
            partyIndex = createPartyIndex(parties);
            majorityThreshold = data.majorityThreshold;


            totalSeatsEl.textContent = String(data.totalSeats);
            majorityThresholdEl.textContent = String(data.majorityThreshold);

            renderCards();
            applyInitialSelectionFromUrl();
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
            updateResults();
        })
        .catch((error) => {
            console.error('Failed to load data:', error);
            setResultsPlaceholder('Klarte ikke å laste rådsdata.');
        });
});
