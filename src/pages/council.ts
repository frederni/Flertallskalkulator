import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/council.css';
import { initNavigation } from '../components/navigation';
import { initFooter } from '../components/footer';
import { createPartyCard, createPartyChip } from '../components/partyCard';
import { updateActionButtons } from '../components/actionButtons';
import { celebrateWithConfetti } from '../components/confetti';
import { fetchCouncilData } from '../utils/councilData';
import type { Party } from '../types';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();

    const partyGrid = document.getElementById('partyGrid')!;
    const progressBar = document.getElementById('progressBar') as HTMLDivElement;
    const votesForLabel = document.getElementById('votesFor')!;
    const votesAgainstLabel = document.getElementById('votesAgainst')!;
    const totalVotesFor = document.getElementById('totalVotesFor')!;
    const totalVotesAgainst = document.getElementById('totalVotesAgainst')!;
    const majorityStatus = document.getElementById('majorityStatus')!;
    const selectedPartyTags = document.getElementById('selectedPartyTags')!;
    const selectAllBtn = document.getElementById('selectAllBtn') as HTMLButtonElement;
    const clearAllBtn = document.getElementById('clearAllBtn') as HTMLButtonElement;
    const totalSeatsEl = document.getElementById('totalSeats')!;
    const majorityThresholdEl = document.getElementById('majorityThreshold')!;
    const requiredVotesEl = document.getElementById('requiredVotes')!;
    const shareLinkActions = document.getElementById('shareLinkActions') as HTMLDivElement;
    const copyCoalitionLinkBtn = document.getElementById('copyCoalitionLinkBtn') as HTMLButtonElement;
    const copyCoalitionLinkStatus = document.getElementById('copyCoalitionLinkStatus') as HTMLSpanElement;
    const councilTitle = document.getElementById('councilTitle');
    const councilHeading = document.getElementById('councilHeading');
    const councilDescription = document.getElementById('councilDescription');
    const constellationsLink = document.getElementById('constellationsLink') as HTMLAnchorElement | null;

    const selectedParties = new Set<string>();
    const initialSelectedFromUrl = new Set(
        (new URLSearchParams(window.location.search).get('parties') || '')
            .split('|')
            .map((name) => name.trim())
            .filter(Boolean),
    );
    let parties: Party[] = [];
    let totalSeats = 0;
    let majorityThreshold = 0;
    let hadMajority = false;
    let copyStatusTimeoutId: number | undefined;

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

    function getShareUrl(): string {
        return window.location.href;
    }

    function updateUrlState(): void {
        const url = new URL(window.location.href);
        if (selectedParties.size > 0) {
            url.searchParams.set('parties', Array.from(selectedParties).join('|'));
        } else {
            url.searchParams.delete('parties');
        }
        window.history.replaceState({}, '', url.toString());
    }

    function applyInitialSelectionFromUrl(): void {
        if (initialSelectedFromUrl.size === 0) return;

        const validPartyNames = new Set(parties.map((party) => party.name));
        initialSelectedFromUrl.forEach((partyName) => {
            if (!validPartyNames.has(partyName)) return;
            selectedParties.add(partyName);
            const card = document.querySelector(`[data-name="${partyName}"]`);
            card?.classList.add('selected');
        });
    }

    function toggleParty(partyName: string): void {
        if (selectedParties.has(partyName)) {
            selectedParties.delete(partyName);
        } else {
            selectedParties.add(partyName);
        }

        const card = document.querySelector(`[data-name="${partyName}"]`);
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
        const votesFor = selectedArray.reduce((sum, name) => {
            const party = parties.find((p) => p.name === name);
            return sum + (party?.seats || 0);
        }, 0);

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
            const currentParams = new URLSearchParams(window.location.search);
            const councilId = currentParams.get('council');
            if (councilId) {
                url.searchParams.set('council', councilId);
            }
            if (selectedParties.size > 0) {
                url.searchParams.set('parties', Array.from(selectedParties).join('|'));
            }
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
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach((card) => {
            card.classList.add('selected');
            selectedParties.add((card as HTMLElement).dataset.name!);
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

    copyCoalitionLinkBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(getShareUrl());
            setCopyStatus('Lenke kopiert');
        } catch {
            setCopyStatus('Kunne ikke kopiere lenke');
        }
    });

    // Load data
    fetchCouncilData()
        .then((data) => {
            parties = data.parties;
            totalSeats = data.totalSeats;
            majorityThreshold = data.majorityThreshold;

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
            applyInitialSelectionFromUrl();
            updateResults();
        })
        .catch((error) => {
            console.error('Failed to load data:', error);
            majorityStatus.textContent = 'Klarte ikke å laste rådsdata.';
        });
});
