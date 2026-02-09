// navigationConfig.js - Central navigation configuration
// Contains all navigation links for the website

window.navigationConfig = {
    linkCategories: [
        {
            categoryTitle: "Parliament & Councils",
            links: [
                { href: "index.html", title: "Home" },
                { href: "council.html?council=stortinget", title: "Storting" },
                { href: "council.html?council=oslo_council", title: "Oslo bystyre" }
            ]
        },
        {
            categoryTitle: "District Councils",
            links: [
                { href: "council.html?council=alna", title: "Alna" },
                { href: "council.html?council=bjerke", title: "Bjerke" },
                { href: "council.html?council=frogner", title: "Frogner" },
                { href: "council.html?council=gamle_oslo", title: "Gamle Oslo" },
                { href: "council.html?council=grorud", title: "Grorud" },
                { href: "council.html?council=grunerlokka", title: "Grünerløkka" },
                { href: "council.html?council=nordre_aker", title: "Nordre Aker" },
                { href: "council.html?council=nordstrand", title: "Nordstrand" },
                { href: "council.html?council=sagene", title: "Sagene" },
                { href: "council.html?council=st_hanshaugen", title: "St. Hanshaugen" },
                { href: "council.html?council=stovner", title: "Stovner" },
                { href: "council.html?council=sondre_nordstrand", title: "Søndre Nordstrand" },
                { href: "council.html?council=ullern", title: "Ullern" },
                { href: "council.html?council=vestre_aker", title: "Vestre Aker" },
                { href: "council.html?council=ostensjo", title: "Østensjø" }
            ]
        },
        {
            categoryTitle: "Tools",
            links: [
                { href: "party-constellations.html", title: "Constellations" }
            ]
        }
    ]
};

if (window.navigationConfig && window.navigationConfig.linkCategories) {
    console.log("Navigation config loaded with categories:", window.navigationConfig.linkCategories.length, "categories defined.");
} else {
    console.error("Navigation config failed to load or initialize properly with categories.");
}
