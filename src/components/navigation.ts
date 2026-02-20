import { linkCategories } from '../config/navigation';

/** Populate the desktop navigation with categorized dropdowns */
function populateDesktopNav(): void {
    const desktopNavContainer = document.querySelector('.nav-links');
    if (!desktopNavContainer) return;

    desktopNavContainer.innerHTML = '';
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const currentSearch = window.location.search;
    const currentHref = currentPage + currentSearch;

    linkCategories.forEach((category) => {
        const dropdown = document.createElement('div');
        dropdown.className = 'nav-category-dropdown';

        const title = document.createElement('span');
        title.className = 'nav-category-title';
        title.textContent = category.categoryTitle;
        dropdown.appendChild(title);

        const content = document.createElement('div');
        content.className = 'dropdown-content';

        let isCategoryActive = false;
        category.links.forEach((link) => {
            const a = document.createElement('a');
            a.href = link.href;
            a.textContent = link.title;
            if (link.href === currentHref || link.href === currentPage) {
                a.classList.add('active');
                isCategoryActive = true;
            }
            content.appendChild(a);
        });

        if (isCategoryActive) {
            title.classList.add('active-category');
        }

        dropdown.appendChild(content);
        desktopNavContainer.appendChild(dropdown);
    });
}

/** Populate the mobile slide-in menu */
function populateMobileMenu(): void {
    const container = document.getElementById('mobileMenuItems');
    if (!container) return;

    container.innerHTML = '';
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const currentSearch = window.location.search;
    const currentHref = currentPage + currentSearch;

    linkCategories.forEach((category) => {
        const header = document.createElement('h4');
        header.className = 'mobile-menu-category-title';
        header.textContent = category.categoryTitle;
        container.appendChild(header);

        category.links.forEach((link) => {
            const a = document.createElement('a');
            a.href = link.href;
            a.textContent = link.title;
            if (link.href === currentHref || link.href === currentPage) {
                a.classList.add('active');
            }
            container.appendChild(a);
        });
    });
}

/** Set up burger menu open/close event listeners */
function setupMenuEvents(): void {
    const burgerBtn = document.getElementById('burgerMenu');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeBtn = document.getElementById('closeMenu');
    const overlay = document.getElementById('menuOverlay');

    if (!burgerBtn || !mobileMenu || !closeBtn || !overlay) return;

    function openMenu(): void {
        mobileMenu!.classList.add('active');
        overlay!.classList.add('active');
        document.body.classList.add('menu-open');
    }

    function closeMenu(): void {
        mobileMenu!.classList.remove('active');
        overlay!.classList.remove('active');
        document.body.classList.remove('menu-open');
    }

    burgerBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);
}

/** Initialize all navigation (call once on DOMContentLoaded) */
export function initNavigation(): void {
    populateDesktopNav();
    populateMobileMenu();
    setupMenuEvents();
}
