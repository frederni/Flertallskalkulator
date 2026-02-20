import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/constellations.css';
import { initNavigation } from '../components/navigation';
import { createPartyCard, createPartyTag } from '../components/partyCard';
import { updateActionButtons } from '../components/actionButtons';
import { fetchCouncilData, getCouncilIdFromUrl } from '../utils/councilData';
import { getCouncil } from '../config/councils';
import { getCombinations } from '../utils/combinations';
import type { Party, MajorityCombination } from '../types';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();

    const partySelector = document.getElementById('partySelector')!;
    const resultsOutput = document.getElementById('resultsOutput')!;
    const totalSeatsEl = document.getElementById('totalSeats')!;
    const majorityThresholdEl = document.getElementById('majorityThreshold')!;
    const selectAllBtn = document.getElementById('selectAllBtn') as HTMLButtonElement;
    const clearAllBtn = document.getElementById('clearAllBtn') as HTMLButtonElement;
    const subtitle = document.getElementById('constellationsSubtitle');
    const councilSelect = document.getElementById('councilSelect') as HTMLSelectElement;

    const selectedParties = new Set<string>();
    let parties: Party[] = [];
    let majorityThreshold = 0;

    // Populate council selector with optgroups
    const currentCouncilId = getCouncilIdFromUrl();

    const mainCouncils = [
        getCouncil('stortinget')!,
        getCouncil('oslo_council')!,
    ];
    const districtCouncils = [
        'alna', 'bjerke', 'frogner', 'gamle_oslo', 'grorud', 'grunerlokka',
        'nordre_aker', 'nordstrand', 'sagene', 'st_hanshaugen', 'stovner',
        'sondre_nordstrand', 'ullern', 'vestre_aker', 'ostensjo',
    ].map((id) => getCouncil(id)!);

    const groups: { label: string; councils: typeof mainCouncils }[] = [
        { label: 'Storting og bystyre', councils: mainCouncils },
        { label: 'Bydelsutvalg', councils: districtCouncils },
    ];

    groups.forEach(({ label, councils }) => {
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

    councilSelect.addEventListener('change', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('council', councilSelect.value);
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
        if (selectedParties.size < 2) {
            resultsOutput.innerHTML =
                '<p class="placeholder-text">Velg to eller flere partier for å se flertallskombinasjoner.</p>';
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
            return;
        }

        const partyArray = Array.from(selectedParties);
        const combinations = getCombinations(partyArray);

        const majorityCombos: MajorityCombination[] = combinations
            .map((combo) => {
                const seatCount = combo.reduce((sum, name) => {
                    const party = parties.find((p) => p.name === name);
                    return sum + (party?.seats || 0);
                }, 0);
                return { combo, seatCount };
            })
            .filter((item) => item.seatCount >= majorityThreshold)
            .sort((a, b) => b.seatCount - a.seatCount);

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

    // Load data
    fetchCouncilData()
        .then((data) => {
            parties = data.parties;
            majorityThreshold = data.majorityThreshold;

            if (subtitle) {
                subtitle.textContent = `Se alle flertallskombinasjoner i ${data.council.display}`;
            }

            totalSeatsEl.textContent = String(data.totalSeats);
            majorityThresholdEl.textContent = String(data.majorityThreshold);

            renderCards();
            updateActionButtons(selectAllBtn, clearAllBtn, parties.length, selectedParties.size);
        })
        .catch((error) => {
            console.error('Failed to load data:', error);
            resultsOutput.innerHTML = '<p class="placeholder-text">Klarte ikke å laste rådsdata.</p>';
        });
});
