import type { CsvRow } from '../types';
import Papa from 'papaparse';

/** Parse CSV text into an array of objects */
export function parseCsv(text: string): CsvRow[] {
    const parsed = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header: string) => header.replace(/^\uFEFF/, '').trim().toLowerCase(),
        transform: (value: string) => value.trim(),
    });

    if (parsed.errors.length > 0) {
        const firstError = parsed.errors[0];
        throw new Error(`CSV parse error (${firstError.code}): ${firstError.message}`);
    }

    return parsed.data.map((row: Record<string, string>) => {
        const normalized: CsvRow = {
            party: (row.party || '').trim(),
            seats: (row.seats || '').trim(),
        };

        Object.entries(row).forEach(([key, value]) => {
            if (key === 'party' || key === 'seats') return;
            normalized[key] = (value || '').toString().trim();
        });

        return normalized;
    });
}

/** Fetch and parse a CSV file */
export async function fetchAndParseCsv(filePath: string): Promise<CsvRow[]> {
    const response = await fetch(filePath);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${filePath}: ${response.statusText}`);
    }
    const csvText = await response.text();
    return parseCsv(csvText);
}
