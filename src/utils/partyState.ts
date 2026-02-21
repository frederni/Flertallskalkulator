import type { Party } from '../types';
import { getOptionalByDataAttribute, getRequiredDatasetValue } from './dom';

export interface PartyIndex {
    byName: Map<string, Party>;
    seatsByName: Map<string, number>;
    validNames: Set<string>;
}

export function createPartyIndex(parties: Party[]): PartyIndex {
    const byName = new Map<string, Party>();
    const seatsByName = new Map<string, number>();

    parties.forEach((party) => {
        byName.set(party.name, party);
        seatsByName.set(party.name, party.seats);
    });

    return {
        byName,
        seatsByName,
        validNames: new Set(byName.keys()),
    };
}

export function getSeatsForPartyNames(
    partyNames: Iterable<string>,
    seatsByName: ReadonlyMap<string, number>,
): number {
    let total = 0;
    for (const partyName of partyNames) {
        total += seatsByName.get(partyName) ?? 0;
    }
    return total;
}

export function applyInitialCardSelection(
    initialNames: Iterable<string>,
    selectedParties: Set<string>,
    validNames: ReadonlySet<string>,
    dataAttribute: string,
): void {
    for (const partyName of initialNames) {
        if (!validNames.has(partyName)) continue;
        selectedParties.add(partyName);
        const card = getOptionalByDataAttribute<HTMLElement>(dataAttribute, partyName);
        card?.classList.add('selected');
    }
}

export function selectAllPartyCards(
    selectedParties: Set<string>,
    datasetKey: string,
): void {
    selectedParties.clear();
    document.querySelectorAll('.party-card').forEach((card) => {
        const el = card as HTMLElement;
        el.classList.add('selected');
        const partyName = getRequiredDatasetValue(el, datasetKey);
        selectedParties.add(partyName);
    });
}

export function clearAllPartyCards(selectedParties: Set<string>): void {
    selectedParties.clear();
    document.querySelectorAll('.party-card').forEach((card) =>
        card.classList.remove('selected'),
    );
}
