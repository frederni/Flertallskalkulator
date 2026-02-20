import type { PartyMeta, PartyRegistry } from '../types';

const parties: PartyRegistry = {
    'arbeiderpartiet': {
        fullName: 'Arbeiderpartiet',
        abbr: 'Ap',
        color: '#E2001A',
        logo: 'ap.png',
    },
    'høyre': {
        fullName: 'Høyre',
        abbr: 'H',
        color: '#005FAB',
        logo: 'h.png',
    },
    'fremskrittspartiet': {
        fullName: 'Fremskrittspartiet',
        abbr: 'FrP',
        color: '#002B7F',
        logo: 'frp.png',
    },
    'sv - sosialistisk venstreparti': {
        fullName: 'SV - Sosialistisk Venstreparti',
        abbr: 'SV',
        color: '#D61958',
        logo: 'sv.png',
    },
    'miljøpartiet de grønne': {
        fullName: 'Miljøpartiet De Grønne',
        abbr: 'MDG',
        color: '#3A9D23',
        logo: 'mdg.png',
    },
    'rødt': {
        fullName: 'Rødt',
        abbr: 'R',
        color: '#B00000',
        logo: 'r.png',
    },
    'venstre': {
        fullName: 'Venstre',
        abbr: 'V',
        color: '#00A15C',
        logo: 'v.png',
    },
    'kristelig folkeparti': {
        fullName: 'Kristelig Folkeparti',
        abbr: 'KrF',
        color: '#FFB000',
        logo: 'krf.png',
    },
    'senterpartiet': {
        fullName: 'Senterpartiet',
        abbr: 'Sp',
        color: '#003D82',
        logo: 'sp.png',
    },
    'partiet sentrum': {
        fullName: 'Partiet Sentrum',
        abbr: 'PS',
        color: '#d28525',
        logo: 'ps.png',
    },
};

function fallbackMeta(name: string): PartyMeta {
    return {
        fullName: name,
        abbr: name
            .split(' ')
            .filter(Boolean)
            .map((w) => w[0].toUpperCase())
            .join(''),
        color: '#6c757d',
        logo: null,
    };
}

export function getPartyMeta(name: string): PartyMeta {
    const normalized = name.toLowerCase().trim();
    return parties[normalized] ?? fallbackMeta(name);
}

export function getAbbr(name: string): string {
    return getPartyMeta(name).abbr;
}

export function getColor(name: string): string {
    return getPartyMeta(name).color;
}

export function getLogoPath(name: string): string | null {
    const logo = getPartyMeta(name).logo;
    return logo ? `images/parties/${logo}` : null;
}

export function getFullName(name: string): string {
    return getPartyMeta(name).fullName;
}
