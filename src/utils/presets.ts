export interface CoalitionPreset {
    name: string;
    parties: string[];
    updatedAt: number;
}

interface DefaultPresetTemplate {
    name: string;
    aliases: string[];
}

const DEFAULT_PRESET_TEMPLATES: DefaultPresetTemplate[] = [
    {
        name: 'Borgerlig',
        aliases: [
            'høyre',
            'fremskrittspartiet',
            'venstre',
            'kristelig folkeparti',
        ],
    },
    {
        name: 'Rødgrønt',
        aliases: [
            'arbeiderpartiet',
            'sv',
            'sv - sosialistisk venstreparti',
            'senterpartiet',
            'rødt',
            'miljøpartiet de grønne',
        ],
    },
    {
        name: 'Venstresiden',
        aliases: [
            'arbeiderpartiet',
            'sv',
            'sv - sosialistisk venstreparti',
            'rødt',
        ],
    },
    {
        name: 'Sentrum-Høyre',
        aliases: [
            'høyre',
            'venstre',
            'kristelig folkeparti',
            'partiet sentrum',
        ],
    },
];

function normalizePartyName(name: string): string {
    return name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

export function getDefaultCoalitionPresets(availablePartyNames: string[]): CoalitionPreset[] {
    const partyByNormalizedName = new Map<string, string>();
    availablePartyNames.forEach((partyName) => {
        partyByNormalizedName.set(normalizePartyName(partyName), partyName);
    });

    return DEFAULT_PRESET_TEMPLATES
        .map((template, index) => {
            const matchedParties: string[] = [];

            template.aliases.forEach((alias) => {
                const matched = partyByNormalizedName.get(normalizePartyName(alias));
                if (matched && !matchedParties.includes(matched)) {
                    matchedParties.push(matched);
                }
            });

            return {
                name: template.name,
                parties: matchedParties,
                updatedAt: -index,
            } satisfies CoalitionPreset;
        })
        .filter((preset) => preset.parties.length >= 2);
}

function getStorageKey(scope: string): string {
    return `coalition-presets:${scope}`;
}

export function readCoalitionPresets(scope: string): CoalitionPreset[] {
    try {
        const raw = window.localStorage.getItem(getStorageKey(scope));
        if (!raw) return [];

        const parsed = JSON.parse(raw) as CoalitionPreset[];
        if (!Array.isArray(parsed)) return [];

        return parsed
            .filter((preset) => preset && typeof preset.name === 'string' && Array.isArray(preset.parties))
            .sort((a, b) => b.updatedAt - a.updatedAt);
    } catch {
        return [];
    }
}

function writeCoalitionPresets(scope: string, presets: CoalitionPreset[]): void {
    window.localStorage.setItem(getStorageKey(scope), JSON.stringify(presets));
}

export function upsertCoalitionPreset(scope: string, name: string, parties: string[]): CoalitionPreset[] {
    const trimmedName = name.trim();
    if (!trimmedName) {
        return readCoalitionPresets(scope);
    }

    const uniqueParties = Array.from(new Set(parties));
    const nextPreset: CoalitionPreset = {
        name: trimmedName,
        parties: uniqueParties,
        updatedAt: Date.now(),
    };

    const current = readCoalitionPresets(scope).filter((preset) => preset.name !== trimmedName);
    const next = [nextPreset, ...current].sort((a, b) => b.updatedAt - a.updatedAt);
    writeCoalitionPresets(scope, next);
    return next;
}

export function getCoalitionPreset(scope: string, name: string): CoalitionPreset | null {
    const trimmedName = name.trim();
    if (!trimmedName) return null;

    return readCoalitionPresets(scope).find((preset) => preset.name === trimmedName) ?? null;
}

export function deleteCoalitionPreset(scope: string, name: string): CoalitionPreset[] {
    const trimmedName = name.trim();
    if (!trimmedName) {
        return readCoalitionPresets(scope);
    }

    const next = readCoalitionPresets(scope).filter((preset) => preset.name !== trimmedName);
    writeCoalitionPresets(scope, next);
    return next;
}
