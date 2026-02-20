import type { CsvRow, Party } from '../types';
import { getAbbr, getColor } from '../config/parties';
import { getCouncil } from '../config/councils';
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
    return params.get('council') || 'oslo_council';
}

/** Map CSV row data to Party objects */
function mapCsvToParties(data: CsvRow[]): Party[] {
    return data
        .map((entry) => ({
            name: entry.party,
            seats: Number(entry.members || entry.seats) || 0,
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
    const parties = mapCsvToParties(data);
    const totalSeats = parties.reduce((sum, p) => sum + p.seats, 0);
    const majorityThreshold = Math.floor(totalSeats / 2) + 1;

    return { council, parties, totalSeats, majorityThreshold };
}
