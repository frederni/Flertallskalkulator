// partyConfig.js - Single source of truth for party metadata
// Defines party names, abbreviations, colors, and logos

window.partyConfig = {
    parties: {
        'arbeiderpartiet': {
            fullName: 'Arbeiderpartiet',
            abbr: 'Ap',
            color: '#E2001A',
            logo: 'ap.png'
        },
        'høyre': {
            fullName: 'Høyre',
            abbr: 'H',
            color: '#005FAB',
            logo: 'h.png'
        },
        'fremskrittspartiet': {
            fullName: 'Fremskrittspartiet',
            abbr: 'FrP',
            color: '#002B7F',
            logo: 'frp.png'
        },
        'sv - sosialistisk venstreparti': {
            fullName: 'SV - Sosialistisk Venstreparti',
            abbr: 'SV',
            color: '#D61958',
            logo: 'sv.png'
        },
        'miljøpartiet de grønne': {
            fullName: 'Miljøpartiet De Grønne',
            abbr: 'MDG',
            color: '#3A9D23',
            logo: 'mdg.png'
        },
        'rødt': {
            fullName: 'Rødt',
            abbr: 'R',
            color: '#B00000',
            logo: 'r.png'
        },
        'venstre': {
            fullName: 'Venstre',
            abbr: 'V',
            color: '#00A15C',
            logo: 'v.png'
        },
        'kristelig folkeparti': {
            fullName: 'Kristelig Folkeparti',
            abbr: 'KrF',
            color: '#FFB000',
            logo: 'krf.png'
        },
        'senterpartiet': {
            fullName: 'Senterpartiet',
            abbr: 'Sp',
            color: '#003D82',
            logo: 'sp.png'
        },
        'partiet sentrum': {
            fullName: 'Partiet Sentrum',
            abbr: 'PS',
            color: '#d28525',
            logo: 'ps.png'
        }
    },

    /**
     * Get party metadata by name (case-insensitive)
     */
    getPartyMeta(name) {
        const normalized = name.toLowerCase().trim();
        return this.parties[normalized] || {
            fullName: name,
            abbr: name.split(' ').filter(Boolean).map(w => w[0].toUpperCase()).join(''),
            color: '#6c757d',
            logo: null
        };
    },

    /**
     * Get abbreviation for party name
     */
    getAbbr(name) {
        return this.getPartyMeta(name).abbr;
    },

    /**
     * Get color for party name
     */
    getColor(name) {
        return this.getPartyMeta(name).color;
    },

    /**
     * Get logo path for party name
     */
    getLogoPath(name) {
        const logo = this.getPartyMeta(name).logo;
        return logo ? `images/parties/${logo}` : null;
    },

    /**
     * Get full name for party (normalized form)
     */
    getFullName(name) {
        return this.getPartyMeta(name).fullName;
    }
};

if (window.partyConfig && window.partyConfig.parties) {
    console.log('Party config loaded with', Object.keys(window.partyConfig.parties).length, 'parties defined.');
}
