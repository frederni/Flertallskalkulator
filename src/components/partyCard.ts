import type { Party } from '../types';
import { getLogoPath } from '../config/parties';

/** Attach fallback behavior to a party logo image */
export function attachLogoFallback(
    logo: HTMLImageElement,
    initials: HTMLElement,
): void {
    logo.addEventListener('load', () => {
        initials.style.display = 'none';
    });
    logo.addEventListener('error', () => {
        logo.style.display = 'none';
        initials.style.display = 'inline-flex';
    });
}

/**
 * Create a party card element.
 * @param party - The party data
 * @param onClick - Click handler for the card
 * @param dataAttribute - Name for the dataset attribute storing party name
 *                        ('name' for council, 'partyName' for constellations)
 */
export function createPartyCard(
    party: Party,
    onClick: (card: HTMLDivElement) => void,
    dataAttribute: string = 'name',
): HTMLDivElement {
    const card = document.createElement('div');
    card.className = 'party-card';
    card.dataset[dataAttribute] = party.name;
    card.dataset.seats = String(party.seats);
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

    const shortLabel = document.createElement('span');
    shortLabel.className = 'party-name';
    shortLabel.textContent = party.short;

    const fullName = document.createElement('span');
    fullName.className = 'party-fullname';
    fullName.textContent = party.name;

    const seatCount = document.createElement('span');
    seatCount.className = 'party-seats';
    seatCount.textContent = `${party.seats}`;

    card.appendChild(initials);
    card.appendChild(shortLabel);
    card.appendChild(fullName);
    card.appendChild(seatCount);

    card.addEventListener('click', () => onClick(card));

    return card;
}

/**
 * Create a small party tag/chip element (for result displays).
 */
export function createPartyChip(
    party: Party,
    isSelected: boolean,
    onClick?: () => void,
): HTMLSpanElement {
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

    if (onClick) {
        chip.addEventListener('click', onClick);
    }

    return chip;
}

/**
 * Create a party tag for constellation results.
 */
export function createPartyTag(party: Party): HTMLDivElement {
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
    return tag;
}
