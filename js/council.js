document.addEventListener('DOMContentLoaded', () => {
    const partyGrid = document.getElementById('partyGrid');
    const progressBar = document.getElementById('progressBar');
    const votesForLabel = document.getElementById('votesFor');
    const votesAgainstLabel = document.getElementById('votesAgainst');
    const totalVotesFor = document.getElementById('totalVotesFor');
    const totalVotesAgainst = document.getElementById('totalVotesAgainst');
    const majorityStatus = document.getElementById('majorityStatus');
    const selectedPartyTags = document.getElementById('selectedPartyTags');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const totalSeatsEl = document.getElementById('totalSeats');
    const majorityThresholdEl = document.getElementById('majorityThreshold');
    const requiredVotesEl = document.getElementById('requiredVotes');
    const councilTitle = document.getElementById('councilTitle');
    const councilHeading = document.getElementById('councilHeading');
    const councilDescription = document.getElementById('councilDescription');

    const selectedParties = new Set();
    let parties = [];
    let totalSeats = 0;
    let majorityThreshold = 0;
    let hadMajority = false;
    let currentCouncil = null;

    function getCouncilIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('council') || 'oslo_council';
    }

    function getShortName(name) {
        return window.partyConfig.getAbbr(name);
    }

    function getColor(name) {
        return window.partyConfig.getColor(name);
    }

    function getLogoPath(name) {
        return window.partyConfig.getLogoPath(name);
    }

    function attachLogoFallback(logo, initials) {
        if (!logo) return;
        logo.addEventListener('load', () => {
            initials.style.display = 'none';
        });
        logo.addEventListener('error', () => {
            logo.style.display = 'none';
            initials.style.display = 'inline-flex';
        });
    }

    async function fetchData() {
        try {
            const councilId = getCouncilIdFromUrl();
            currentCouncil = window.councilConfig.getCouncil(councilId);

            if (!currentCouncil) {
                majorityStatus.textContent = 'Råd ikke funnet. Kontroller URL.';
                return;
            }

            councilTitle.textContent = currentCouncil.display;
            councilHeading.textContent = currentCouncil.display;
            councilDescription.textContent = `Velg partier for å analysere flertallskonstellasjoner i ${currentCouncil.display}.`;

            const data = await window.csvParser.fetchAndParse(currentCouncil.dataPath);

            parties = data.map(entry => ({
                name: entry.party,
                seats: Number(entry.members || entry.seats) || 0,
                short: getShortName(entry.party),
                color: getColor(entry.party)
            })).sort((a, b) => b.seats - a.seats);

            totalSeats = parties.reduce((sum, party) => sum + party.seats, 0);
            majorityThreshold = Math.floor(totalSeats / 2) + 1;

            totalSeatsEl.textContent = totalSeats;
            majorityThresholdEl.textContent = majorityThreshold;
            requiredVotesEl.textContent = majorityThreshold;

            createPartyCards();
            updateResults();
        } catch (error) {
            console.error('Failed to load data:', error);
            majorityStatus.textContent = 'Klarte ikke å laste rådsdata.';
        }
    }

    function createPartyCards() {
        partyGrid.innerHTML = '';
        parties.forEach(party => {
            const partyCard = document.createElement('div');
            partyCard.className = 'party-card';
            partyCard.dataset.name = party.name;
            partyCard.dataset.seats = party.seats;
            partyCard.title = `${party.name} (${party.seats} seats)`;

            const initials = document.createElement('div');
            initials.className = 'party-initials';
            initials.textContent = party.short;
            initials.style.backgroundColor = party.color;

            const logoPath = getLogoPath(party.name);
            let logo = null;
            if (logoPath) {
                logo = document.createElement('img');
                logo.className = 'party-logo';
                logo.src = logoPath;
                logo.alt = party.name;
                attachLogoFallback(logo, initials);
                partyCard.appendChild(logo);
            }

            const shortLabel = document.createElement('span');
            shortLabel.className = 'party-name';
            shortLabel.textContent = party.short;

            const fullName = document.createElement('span');
            fullName.className = 'party-fullname';
            fullName.textContent = party.name;

            partyCard.appendChild(initials);
            partyCard.appendChild(shortLabel);
            partyCard.appendChild(fullName);

            partyCard.addEventListener('click', () => toggleParty(partyCard));
            partyGrid.appendChild(partyCard);
        });
    }

    function toggleParty(partyCard, partyName) {
        if (!partyName) {
            partyName = partyCard.dataset.name;
        }
        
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

    selectAllBtn.addEventListener('click', () => {
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach(card => {
            card.classList.add('selected');
            selectedParties.add(card.dataset.name);
        });
        updateResults();
    });

    clearAllBtn.addEventListener('click', () => {
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach(card => card.classList.remove('selected'));
        updateResults();
    });

    function updateResults() {
        const selectedArray = Array.from(selectedParties);
        const votesFor = selectedArray.reduce((sum, name) => {
            const party = parties.find(p => p.name === name);
            return sum + (party?.seats || 0);
        }, 0);

        const votesAgainst = totalSeats - votesFor;
        const percent = totalSeats > 0 ? (votesFor / totalSeats) * 100 : 0;

        progressBar.style.width = `${percent}%`;
        votesForLabel.textContent = votesFor;
        votesAgainstLabel.textContent = votesAgainst;
        totalVotesFor.textContent = votesFor;
        totalVotesAgainst.textContent = votesAgainst;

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
        updateActionButtons();
    }

    function renderSelectedParties(selectedArray) {
        selectedPartyTags.innerHTML = '';

        parties.forEach(party => {
            const isSelected = selectedArray.includes(party.name);
            
            const chip = document.createElement('span');
            chip.className = 'party-chip';
            chip.style.cursor = 'pointer';
            chip.style.borderColor = party.color;
            chip.style.backgroundColor = isSelected ? `${party.color}22` : '#e0e0e0';
            chip.style.opacity = isSelected ? '1' : '0.5';
            chip.style.transition = 'all 0.2s ease';
            chip.title = `Klikk for å ${isSelected ? 'fjerne' : 'velge'} ${party.name}`;

            const initials = document.createElement('span');
            initials.className = 'party-initials';
            initials.style.height = '22px';
            initials.style.width = '22px';
            initials.style.fontSize = '0.65rem';
            initials.style.marginBottom = '0';
            initials.textContent = party.short;
            initials.style.backgroundColor = isSelected ? party.color : '#999';

            const logoPath = getLogoPath(party.name);
            if (logoPath) {
                const logo = document.createElement('img');
                logo.className = 'party-logo-small';
                logo.src = logoPath;
                logo.alt = party.name;
                logo.style.opacity = isSelected ? '1' : '0.5';
                attachLogoFallback(logo, initials);
                chip.appendChild(logo);
            }

            const label = document.createElement('span');
            label.textContent = `${party.name} (${party.seats})`;
            label.style.color = isSelected ? '#333' : '#999';

            chip.appendChild(initials);
            chip.appendChild(label);
            
            chip.addEventListener('click', () => toggleParty(
                document.querySelector(`[data-name="${party.name}"]`) || chip,
                party.name
            ));
            
            selectedPartyTags.appendChild(chip);
        });
    }

    function updateActionButtons() {
        if (!selectAllBtn || !clearAllBtn) return;
        const totalCount = parties.length;
        const selectedCount = selectedParties.size;
        selectAllBtn.style.backgroundColor = (totalCount > 0 && selectedCount === totalCount) ? '#253325' : '#539760';
        clearAllBtn.style.backgroundColor = (selectedCount === 0) ? '#253325' : '#539760';
    }

    function celebrateWithConfetti() {
        if (typeof confetti !== 'function') return;
        const colors = ['#005FAB', '#E2001A', '#3A9D23', '#D61958', '#00A15C', '#B00000', '#002B7F', '#FFB000', '#7C4DFF'];
        confetti({
            particleCount: 140,
            spread: 90,
            origin: { y: 0.85 },
            colors
        });
        setTimeout(() => {
            confetti({
                particleCount: 90,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.6 },
                colors
            });
        }, 250);
        setTimeout(() => {
            confetti({
                particleCount: 90,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.6 },
                colors
            });
        }, 400);
    }

    fetchData();
});
