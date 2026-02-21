/** Metadata for a single political party */
export interface PartyMeta {
    fullName: string;
    abbr: string;
    color: string;
    logo: string | null;
}

/** Party registry keyed by lowercase party name */
export type PartyRegistry = Record<string, PartyMeta>;

/** A party with its seat count, derived from CSV data */
export interface Party {
    name: string;
    seats: number;
    short: string;
    color: string;
}

/** Definition of a council / organ */
export interface CouncilConfig {
    id: string;
    name: string;
    display: string;
    dataPath: string;
}

/** Grouped councils for selector/navigation rendering */
export interface CouncilGroup {
    label: string;
    councils: CouncilConfig[];
}

/** A navigation link */
export interface NavLink {
    href: string;
    title: string;
}

/** A navigation category grouping links */
export interface NavCategory {
    categoryTitle: string;
    links: NavLink[];
}

/** A parsed CSV row for council data */
export interface CsvRow {
    party: string;
    seats: string;
    [key: string]: string | undefined;
}

/** A majority combination result */
export interface MajorityCombination {
    combo: string[];
    seatCount: number;
}
