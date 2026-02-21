import type { CsvRow, Party } from '../types';
import { getAbbr, getColor } from '../config/parties';
import { getCouncil } from '../config/councils';
import { URL_PARAM } from '../config/urlParams';
import { fetchAndParseCsv } from './csvParser';
import type { CouncilConfig } from '../types';

export interface CouncilData {
    council: CouncilConfig;
    parties: Party[];
    totalSeats: number;
    majorityThreshold: number;
}

/** Get council ID from URL query parameter */
export function getCouncilIdFromUrl(): string {
    const params = new URLSearchParams(window.location.search);
    return params.get(URL_PARAM.council) || 'oslo_council';
}

function validateCsvRows(rows: CsvRow[], councilId: string): void {
    const seenParties = new Set<string>();

    rows.forEach((row, index) => {
        const rowNumber = index + 2;
        const partyName = (row.party || '').trim();
        const seatsRaw = (row.seats || '').trim();

        if (!partyName) {
            throw new Error(`Invalid CSV for ${councilId}: missing party in row ${rowNumber}`);
        }

        if (!seatsRaw) {
            throw new Error(`Invalid CSV for ${councilId}: missing seats for ${partyName} in row ${rowNumber}`);
        }

        const seats = Number(seatsRaw);
        if (!Number.isFinite(seats) || !Number.isInteger(seats) || seats < 0) {
            throw new Error(
                `Invalid CSV for ${councilId}: seats must be a non-negative integer for ${partyName} in row ${rowNumber}`,
            );
        }

        if (seenParties.has(partyName)) {
            throw new Error(`Invalid CSV for ${councilId}: duplicate party ${partyName}`);
        }

        seenParties.add(partyName);
    });
}

/** Map CSV row data to Party objects */
function mapCsvToParties(data: CsvRow[]): Party[] {
    return data
        .map((entry) => ({
            name: entry.party,
            seats: Number(entry.seats) || 0,
            short: getAbbr(entry.party),
            color: getColor(entry.party),
        }))
        .sort((a, b) => b.seats - a.seats);
}

/** Fetch and process council data */
export async function fetchCouncilData(): Promise<CouncilData> {
    const councilId = getCouncilIdFromUrl();
    const council = getCouncil(councilId);

    if (!council) {
        throw new Error(`Council not found: ${councilId}`);
    }

    const data = await fetchAndParseCsv(council.dataPath);
    validateCsvRows(data, councilId);
    const parties = mapCsvToParties(data);
    const totalSeats = parties.reduce((sum, p) => sum + p.seats, 0);
    const majorityThreshold = Math.floor(totalSeats / 2) + 1;

    return { council, parties, totalSeats, majorityThreshold };
}
