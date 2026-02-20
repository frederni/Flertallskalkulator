import type { CsvRow } from '../types';

/** Parse CSV text into an array of objects */
export function parseCsv(text: string): CsvRow[] {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length === 0) return [];

    const [headerLine, ...rows] = lines;
    const headers = headerLine.split(',').map((h) => h.trim());

    return rows
        .filter((row) => row.trim().length > 0)
        .map((row) => {
            const values = row.split(',').map((v) => v.trim());
            return headers.reduce<CsvRow>((acc, key, idx) => {
                acc[key] = values[idx] || '';
                return acc;
            }, {} as CsvRow);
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
