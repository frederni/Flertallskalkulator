import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/home.css';
import { initNavigation } from '../components/navigation';
import { initFooter } from '../components/footer';
import { getCouncilGroups } from '../config/councils';

function initDistrictModal(): void {
    const card = document.getElementById('bydelsCard');
    const overlay = document.getElementById('districtOverlay');
    const closeBtn = document.getElementById('districtClose');
    const districtLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.district-link'));

    if (!card || !overlay || !closeBtn) return;

    const modalCard = card;
    const modalOverlay = overlay;
    const modalCloseBtn = closeBtn;
    let activeDistrictId: string | undefined;

    const districtGroup = getCouncilGroups().find((group) => group.label === 'Bydelsutvalg');
    const validDistrictIds = new Set((districtGroup?.councils || []).map((council) => council.id));

    function getDistrictLinkById(districtId: string): HTMLAnchorElement | undefined {
        return districtLinks.find((link) => {
            const href = new URL(link.href, window.location.origin);
            return href.searchParams.get('council') === districtId;
        });
    }

    function syncUrlState(isOpen: boolean, districtId?: string): void {
        const url = new URL(window.location.href);

        if (isOpen) {
            url.searchParams.set('districtModal', '1');
        } else {
            url.searchParams.delete('districtModal');
            url.searchParams.delete('district');
        }

        if (districtId && validDistrictIds.has(districtId)) {
            url.searchParams.set('district', districtId);
        } else if (isOpen) {
            url.searchParams.delete('district');
        }

        window.history.replaceState({}, '', url.toString());
    }

    function clearHighlightedDistrict(): void {
        districtLinks.forEach((link) => link.classList.remove('district-link-highlighted'));
        activeDistrictId = undefined;
    }

    function highlightDistrict(districtId: string): void {
        clearHighlightedDistrict();
        const districtLink = getDistrictLinkById(districtId);
        if (!districtLink) return;

        districtLink.classList.add('district-link-highlighted');
        districtLink.scrollIntoView({ block: 'nearest' });
        districtLink.focus({ preventScroll: true });
        activeDistrictId = districtId;
    }

    function openModal(districtId?: string): void {
        modalOverlay.classList.add('active');
        syncUrlState(true, districtId);

        if (districtId && validDistrictIds.has(districtId)) {
            highlightDistrict(districtId);
            return;
        }

        clearHighlightedDistrict();
    }

    function closeModal(): void {
        modalOverlay.classList.remove('active');
        clearHighlightedDistrict();
        syncUrlState(false);
    }

    modalCard.addEventListener('click', () => {
        openModal();
    });

    modalCloseBtn.addEventListener('click', () => {
        closeModal();
    });

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });

    districtLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const href = new URL(link.href, window.location.origin);
            const districtId = href.searchParams.get('council');
            if (!districtId || !validDistrictIds.has(districtId)) return;
            activeDistrictId = districtId;
            syncUrlState(true, districtId);
        });
    });

    const params = new URLSearchParams(window.location.search);
    const deepLinkedDistrict = params.get('district');
    const shouldOpenFromUrl = params.get('districtModal') === '1' || Boolean(deepLinkedDistrict);

    if (shouldOpenFromUrl) {
        openModal(deepLinkedDistrict && validDistrictIds.has(deepLinkedDistrict) ? deepLinkedDistrict : undefined);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();
    initDistrictModal();
});
