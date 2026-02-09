document.addEventListener('DOMContentLoaded', () => {
    const partySelector = document.getElementById('partySelector');
    const resultsOutput = document.getElementById('resultsOutput');
    const totalSeatsEl = document.getElementById('totalSeats');
    const majorityThresholdEl = document.getElementById('majorityThreshold');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const constellationsSubtitle = document.getElementById('constellationsSubtitle');

    const selectedParties = new Set();
    let parties = [];
    let totalSeats = 0;
    let majorityThreshold = 0;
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

    function parseCsv(text) {
        return window.csvParser.parse(text);
    }

    async function fetchData() {
        try {
            const councilId = getCouncilIdFromUrl();
            currentCouncil = window.councilConfig.getCouncil(councilId);

            if (!currentCouncil) {
                resultsOutput.innerHTML = '<p class="placeholder-text">Råd ikke funnet.</p>';
                return;
            }

            if (constellationsSubtitle) {
                constellationsSubtitle.textContent = `Se alle flertallskombinasjoner i ${currentCouncil.display}`;
            }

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

            createPartyCards();
            updateActionButtons();
        } catch (error) {
            console.error('Failed to load data:', error);
            resultsOutput.innerHTML = '<p class="placeholder-text">Klarte ikke å laste rådsdata.</p>';
        }
    }

    function createPartyCards() {
        partySelector.innerHTML = '';
        parties.forEach(party => {
            const card = document.createElement('div');
            card.className = 'party-card';
            card.dataset.partyName = party.name;
            card.dataset.seats = party.seats;
            card.title = `${party.name} (${party.seats} seter)`;

            const initials = document.createElement('div');
            initials.className = 'party-initials';
            initials.textContent = party.short;
            initials.style.backgroundColor = party.color;

            const logoPath = getLogoPath(party.name);
            if (logoPath) {
                const logo = document.createElement('img');
                logo.className = 'party-logo';
                logo.src = logoPath;
                logo.alt = party.name;
                attachLogoFallback(logo, initials);
                card.appendChild(logo);
            }

            const name = document.createElement('span');
            name.className = 'party-name';
            name.textContent = party.short;

            const fullName = document.createElement('span');
            fullName.className = 'party-fullname';
            fullName.textContent = party.name;

            card.appendChild(initials);
            card.appendChild(name);
            card.appendChild(fullName);
            partySelector.appendChild(card);

            card.addEventListener('click', () => {
                togglePartySelection(party.name, card);
            });
        });
    }

    function togglePartySelection(partyName, card) {
        if (selectedParties.has(partyName)) {
            selectedParties.delete(partyName);
            card.classList.remove('selected');
        } else {
            selectedParties.add(partyName);
            card.classList.add('selected');
        }
        updateResults();
    }

    selectAllBtn.addEventListener('click', () => {
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach(card => {
            selectedParties.add(card.dataset.partyName);
            card.classList.add('selected');
        });
        updateResults();
    });

    clearAllBtn.addEventListener('click', () => {
        selectedParties.clear();
        document.querySelectorAll('.party-card').forEach(card => card.classList.remove('selected'));
        updateResults();
    });

    function updateResults() {
        if (selectedParties.size < 2) {
            resultsOutput.innerHTML = '<p class="placeholder-text">Velg to eller flere partier for å se flertallskombinasjoner.</p>';
            updateActionButtons();
            return;
        }

        const partyArray = Array.from(selectedParties);
        const combinations = getCombinations(partyArray);
        const majorityCombos = combinations
            .map(combo => {
                const seatCount = combo.reduce((sum, name) => {
                    const party = parties.find(p => p.name === name);
                    return sum + (party?.seats || 0);
                }, 0);
                return { combo, seatCount };
            })
            .filter(item => item.seatCount >= majorityThreshold)
            .sort((a, b) => b.seatCount - a.seatCount);

        resultsOutput.innerHTML = '';

        if (majorityCombos.length === 0) {
            resultsOutput.innerHTML = '<p class="placeholder-text">Ingen av kombinasjonene gir flertall.</p>';
            updateActionButtons();
            return;
        }

        majorityCombos.forEach(item => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'constellation-result';

            const header = document.createElement('div');
            header.className = 'constellation-header';

            item.combo.forEach(name => {
                const party = parties.find(p => p.name === name);
                if (!party) return;

                const tag = document.createElement('div');
                tag.className = 'party-tag';
                tag.style.borderColor = party.color;
                tag.style.backgroundColor = `${party.color}22`;

                const initials = document.createElement('span');
                initials.className = 'party-initials';
                initials.style.height = '22px';
                initials.style.width = '22px';
                initials.style.fontSize = '0.65rem';
                initials.style.marginBottom = '0';
                initials.textContent = party.short;
                initials.style.backgroundColor = party.color;

                const logoPath = getLogoPath(party.name);
                if (logoPath) {
                    const logo = document.createElement('img');
                    logo.className = 'party-logo-small';
                    logo.src = logoPath;
                    logo.alt = party.name;
                    attachLogoFallback(logo, initials);
                    tag.appendChild(logo);
                }

                const label = document.createElement('span');
                label.textContent = party.name;

                tag.appendChild(initials);
                tag.appendChild(label);
                header.appendChild(tag);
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

        updateActionButtons();
    }

    function updateActionButtons() {
        if (!selectAllBtn || !clearAllBtn) return;
        const totalCount = parties.length;
        const selectedCount = selectedParties.size;
        selectAllBtn.style.backgroundColor = (totalCount > 0 && selectedCount === totalCount) ? '#253325' : '#539760';
        clearAllBtn.style.backgroundColor = (selectedCount === 0) ? '#253325' : '#539760';
    }

    function getCombinations(arr) {
        const result = [];
        const n = arr.length;
        for (let size = 2; size <= n; size++) {
            function findCombos(start, currentCombo) {
                if (currentCombo.length === size) {
                    result.push([...currentCombo]);
                    return;
                }
                for (let i = start; i < n; i++) {
                    currentCombo.push(arr[i]);
                    findCombos(i + 1, currentCombo);
                    currentCombo.pop();
                }
            }
            findCombos(0, []);
        }
        return result;
    }

    fetchData();
});
