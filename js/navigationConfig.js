// navigationConfig.js - Central navigation configuration
// Contains all navigation links for the website

window.navigationConfig = {
    linkCategories: [
        {
            categoryTitle: "Oslo City Council",
            links: [
                { href: "index.html", title: "Majority Calculator" },
                { href: "party-constellations.html", title: "Constellations" }
            ]
        }
    ]
};

// Check if object was created before logging
if (window.navigationConfig && window.navigationConfig.linkCategories) {
    console.log("Navigation config loaded with categories:", window.navigationConfig.linkCategories.length, "categories defined.");
} else {
    console.error("Navigation config failed to load or initialize properly with categories.");
}
