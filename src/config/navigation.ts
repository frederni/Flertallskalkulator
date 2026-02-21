import type { NavCategory } from '../types';
import { getCouncilGroups } from './councils';

const councilCategories: NavCategory[] = getCouncilGroups().map((group) => ({
    categoryTitle: group.label,
    links: group.councils.map((council) => ({
        href: `council.html?council=${council.id}`,
        title: council.display,
    })),
}));

const homeLink: NavCategory = {
    categoryTitle: 'Hjem',
    links: [{ href: 'index.html', title: 'Hjem' }],
};

const toolsCategory: NavCategory = {
    categoryTitle: 'Verktøy',
    links: [{ href: 'party-constellations.html', title: 'Konstellasjoner' }],
};

export const linkCategories: NavCategory[] = [homeLink, ...councilCategories, toolsCategory];
