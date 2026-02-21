import { linkCategories } from '../config/navigation';
import { getOptionalElement, getOptionalBySelector } from '../utils/dom';

const HEADER_TEMPLATE = `
    <div class="logo-container">
        <a href="index.html" class="logo-text"><i class="fa-solid fa-scale-balanced logo-icon"></i>
            Flertallskalkulator</a>
    </div>
    <div class="nav-links"></div>
`;

const MOBILE_MENU_TEMPLATE = `
    <div class="menu-header">
        <h3>Meny</h3>
        <button class="close-button" id="closeMenu">×</button>
    </div>
    <div class="menu-items" id="mobileMenuItems"></div>
`;

function renderSharedHeader(): void {
    const container = getOptionalBySelector<HTMLElement>('.container');
    if (!container) return;

    let header = container.querySelector<HTMLElement>('header');
    if (!header) {
        header = document.createElement('header');
        container.insertBefore(header, container.firstChild);
    }

    header.id = 'siteHeader';
    header.innerHTML = HEADER_TEMPLATE;
}

function ensureMobileMenuShell(): void {
    let burgerBtn = getOptionalElement<HTMLElement>('burgerMenu');
    if (!burgerBtn) {
        burgerBtn = document.createElement('div');
        burgerBtn.id = 'burgerMenu';
        burgerBtn.className = 'burger-menu';
        document.body.insertBefore(burgerBtn, document.body.firstChild);
    }

    burgerBtn.innerHTML = '';
    for (let i = 0; i < 3; i += 1) {
        const bar = document.createElement('div');
        bar.className = 'burger-bar';
        burgerBtn.appendChild(bar);
    }

    let mobileMenu = getOptionalElement<HTMLElement>('mobileMenu');
    if (!mobileMenu) {
        mobileMenu = document.createElement('div');
        mobileMenu.id = 'mobileMenu';
        mobileMenu.className = 'mobile-menu';
        const anchor = getOptionalBySelector<HTMLElement>('.container');
        if (anchor) {
            document.body.insertBefore(mobileMenu, anchor);
        } else {
            document.body.appendChild(mobileMenu);
        }
    }
    mobileMenu.innerHTML = MOBILE_MENU_TEMPLATE;

    let overlay = getOptionalElement<HTMLElement>('menuOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'menuOverlay';
        overlay.className = 'menu-overlay';
        document.body.appendChild(overlay);
    }
}

/** Populate the desktop navigation with categorized dropdowns */
function populateDesktopNav(): void {
    const desktopNavContainer = getOptionalBySelector<HTMLElement>('.nav-links');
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
    const container = getOptionalElement<HTMLElement>('mobileMenuItems');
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
    const burgerBtn = getOptionalElement<HTMLElement>('burgerMenu');
    const mobileMenu = getOptionalElement<HTMLElement>('mobileMenu');
    const closeBtn = getOptionalElement<HTMLElement>('closeMenu');
    const overlay = getOptionalElement<HTMLElement>('menuOverlay');

    if (!burgerBtn || !mobileMenu || !closeBtn || !overlay) return;

    const menuEl = mobileMenu;
    const overlayEl = overlay;

    function openMenu(): void {
        menuEl.classList.add('active');
        overlayEl.classList.add('active');
        document.body.classList.add('menu-open');
    }

    function closeMenu(): void {
        menuEl.classList.remove('active');
        overlayEl.classList.remove('active');
        document.body.classList.remove('menu-open');
    }

    burgerBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);
}

/** Initialize all navigation (call once on DOMContentLoaded) */
export function initNavigation(): void {
    renderSharedHeader();
    ensureMobileMenuShell();
    populateDesktopNav();
    populateMobileMenu();
    setupMenuEvents();
}
