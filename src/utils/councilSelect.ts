import type { CouncilGroup } from '../types';

export function populateCouncilSelect(
    selectEl: HTMLSelectElement,
    councilGroups: CouncilGroup[],
    selectedCouncilId: string,
): void {
    selectEl.innerHTML = '';

    councilGroups.forEach(({ label, councils }) => {
        const optgroup = document.createElement('optgroup');
        optgroup.label = label;

        councils.forEach((council) => {
            const option = document.createElement('option');
            option.value = council.id;
            option.textContent = council.display;
            option.selected = council.id === selectedCouncilId;
            optgroup.appendChild(option);
        });

        selectEl.appendChild(optgroup);
    });
}