import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/constellations.css';
import { initNavigation } from '../components/navigation';
import { initFooter } from '../components/footer';
import { createPartyCard, createPartyTag } from '../components/partyCard';
import { updateActionButtons } from '../components/actionButtons';
import { fetchCouncilData, getCouncilIdFromUrl } from '../utils/councilData';
import { getCouncilGroups } from '../config/councils';
import { getCombinations } from '../utils/combinations';
import type { Party, MajorityCombination } from '../types';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();

    const partySelector = document.getElementById('partySelector')!;
    const resultsOutput = document.getElementById('resultsOutput')!;
    const totalSeatsEl = document.getElementById('totalSeats')!;
    const majorityThresholdEl = document.getElementById('majorityThreshold')!;
    const selectAllBtn = document.getElementById('selectAllBtn') as HTMLButtonElement;
    const clearAllBtn = document.getElementById('clearAllBtn') as HTMLButtonElement;
    const councilSelect = document.getElementById('councilSelect') as HTMLSelectElement;
    const minimalWinningOnlyEl = document.getElementById('minimalWinningOnly') as HTMLInputElement;
    const coalitionSizeFilterEl = document.getElementById('coalitionSizeFilter') as HTMLSelectElement;

    const selectedParties = new Set<string>();
    const urlParams = new URLSearchParams(window.location.search);
    const initialSelectedFromUrl = new Set(
        (urlParams.get('parties') || '')
            .split('|')
            .map((name) => name.trim())
            .filter(Boolean),
    );
    let parties: Party[] = [];
    let majorityThreshold = 0;

    const initialMinimal = urlParams.get('minimal') === '1';
    const initialSize = urlParams.get('size');
    minimalWinningOnlyEl.checked = initialMinimal;
    if (initialSize && ['all', '2', '3', '4plus'].includes(initialSize)) {
        coalitionSizeFilterEl.value = initialSize;
    }

    function updateUrlState(): void {
        const url = new URL(window.location.href);

        if (selectedParties.size > 0) {
            url.searchParams.set('parties', Array.from(selectedParties).join('|'));
        } else {
            url.searchParams.delete('parties');
        }

        if (minimalWinningOnlyEl.checked) {
            url.searchParams.set('minimal', '1');
        } else {
            url.searchParams.delete('minimal');
        }

        if (coalitionSizeFilterEl.value !== 'all') {
            url.searchParams.set('size', coalitionSizeFilterEl.value);
        } else {
            url.searchParams.delete('size');
        }

        window.history.replaceState({}, '', url.toString());
    }

    function applyInitialSelectionFromUrl(): void {
        if (initialSelectedFromUrl.size === 0) return;

        const validPartyNames = new Set(parties.map((party) => party.name));
        initialSelectedFromUrl.forEach((partyName) => {
            if (!validPartyNames.has(partyName)) return;
            selectedParties.add(partyName);
            const card = document.querySelector(`[data-party-name="${partyName}"]`);
            card?.classList.add('selected');
        });
    }

    // Populate council selector with optgroups
    const currentCouncilId = getCouncilIdFromUrl();

    getCouncilGroups().forEach(({ label, councils }) => {
        const optgroup = document.createElement('optgroup');
        optgroup.label = label;
        councils.forEach((council) => {
            const option = document.createElement('option');
            option.value = council.id;
            option.textContent = council.display;
            if (council.id === currentCouncilId) {
                option.selected = true;
            }
            optgroup.appendChild(option);
        });
        councilSelect.appendChild(optgroup);
    });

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
        return combo.reduce((sum, name) => {
            const party = parties.find((p) => p.name === name);
            return sum + (party?.seats || 0);
        }, 0);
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
        url.searchParams.set('council', councilSelect.value);
        url.searchParams.delete('parties');
        window.location.href = url.toString();
    });

    function toggleParty(partyName: string, card: HTMLDivElement): void {
        if (selectedParties.has(partyName)) {
            selectedParties.delete(partyName);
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
    }

    function updateResults(): void {
        updateUrlState();

        if (selectedParties.size < 2) {
            resultsOutput.innerHTML =
                '<p class="placeholder-text">Velg to eller flere partier for å se flertallskombinasjoner.</p>';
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

        resultsOutput.innerHTML = '';

        if (majorityCombos.length === 0) {
            resultsOutput.innerHTML =
                '<p class="placeholder-text">Ingen av kombinasjonene gir flertall.</p>';
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
            return;
        }

        majorityCombos.forEach((item) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'constellation-result';

            const header = document.createElement('div');
            header.className = 'constellation-header';

            item.combo.forEach((name) => {
                const party = parties.find((p) => p.name === name);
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
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach((card) => {
            const el = card as HTMLElement;
            selectedParties.add(el.dataset.partyName!);
            el.classList.add('selected');
        });
        updateResults();
    });

    clearAllBtn.addEventListener('click', () => {
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach((card) =>
            card.classList.remove('selected'),
        );
        updateResults();
    });

    minimalWinningOnlyEl.addEventListener('change', updateResults);
    coalitionSizeFilterEl.addEventListener('change', updateResults);

    // Load data
    fetchCouncilData()
        .then((data) => {
            parties = data.parties;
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
            resultsOutput.innerHTML = '<p class="placeholder-text">Klarte ikke å laste rådsdata.</p>';
        });
});
