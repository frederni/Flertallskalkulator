import type { CouncilConfig, CouncilGroup } from '../types';

const councils: CouncilConfig[] = [
    { id: 'stortinget', name: 'Stortinget', display: 'Stortinget', dataPath: 'data/stortinget.csv' },
    { id: 'oslo_council', name: 'Oslo bystyre', display: 'Oslo bystyre', dataPath: 'data/oslo_council_member.csv' },
    { id: 'alna', name: 'Alna', display: 'Alna', dataPath: 'data/alna.csv' },
    { id: 'bjerke', name: 'Bjerke', display: 'Bjerke', dataPath: 'data/bjerke.csv' },
    { id: 'frogner', name: 'Frogner', display: 'Frogner', dataPath: 'data/frogner.csv' },
    { id: 'gamle_oslo', name: 'Gamle Oslo', display: 'Gamle Oslo', dataPath: 'data/gamle_oslo.csv' },
    { id: 'grorud', name: 'Grorud', display: 'Grorud', dataPath: 'data/grorud.csv' },
    { id: 'grunerlokka', name: 'Grünerløkka', display: 'Grünerløkka', dataPath: 'data/grunerlokka.csv' },
    { id: 'nordre_aker', name: 'Nordre Aker', display: 'Nordre Aker', dataPath: 'data/nordre_aker.csv' },
    { id: 'nordstrand', name: 'Nordstrand', display: 'Nordstrand', dataPath: 'data/nordstrand.csv' },
    { id: 'sagene', name: 'Sagene', display: 'Sagene', dataPath: 'data/sagene.csv' },
    { id: 'st_hanshaugen', name: 'St. Hanshaugen', display: 'St. Hanshaugen', dataPath: 'data/st_hanshaugen.csv' },
    { id: 'stovner', name: 'Stovner', display: 'Stovner', dataPath: 'data/stovner.csv' },
    { id: 'sondre_nordstrand', name: 'Søndre Nordstrand', display: 'Søndre Nordstrand', dataPath: 'data/sondre_nordstrand.csv' },
    { id: 'ullern', name: 'Ullern', display: 'Ullern', dataPath: 'data/ullern.csv' },
    { id: 'vestre_aker', name: 'Vestre Aker', display: 'Vestre Aker', dataPath: 'data/vestre_aker.csv' },
    { id: 'ostensjo', name: 'Østensjø', display: 'Østensjø', dataPath: 'data/ostensjo.csv' },
];

const councilGroupsConfig: { label: string; councilIds: string[] }[] = [
    { label: 'Storting og bystyre', councilIds: ['stortinget', 'oslo_council'] },
    {
        label: 'Bydelsutvalg',
        councilIds: [
            'alna',
            'bjerke',
            'frogner',
            'gamle_oslo',
            'grorud',
            'grunerlokka',
            'nordre_aker',
            'nordstrand',
            'sagene',
            'st_hanshaugen',
            'stovner',
            'sondre_nordstrand',
            'ullern',
            'vestre_aker',
            'ostensjo',
        ],
    },
];

export function getCouncil(id: string): CouncilConfig | undefined {
    return councils.find((c) => c.id === id);
}

export function getAllCouncils(): CouncilConfig[] {
    return [...councils].sort((a, b) => a.name.localeCompare(b.name));
}

export function getCouncilGroups(): CouncilGroup[] {
    return councilGroupsConfig.map(({ label, councilIds }) => ({
        label,
        councils: councilIds
            .map((id) => getCouncil(id))
            .filter((council): council is CouncilConfig => Boolean(council)),
    }));
}
