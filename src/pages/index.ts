import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/home.css';
import { initNavigation } from '../components/navigation';
import { initFooter } from '../components/footer';
import { getCouncilGroups } from '../config/councils';
import { URL_PARAM } from '../config/urlParams';
import { getRequiredElement } from '../utils/dom';
import {
    getSearchParams,
    readParam,
    replaceSearchParams,
    writeFlagParam,
    writeOptionalParam,
} from '../utils/urlState';

function initDistrictModal(): void {
    const card = getRequiredElement<HTMLDivElement>('bydelsCard');
    const overlay = getRequiredElement<HTMLDivElement>('districtOverlay');
    const closeBtn = getRequiredElement<HTMLButtonElement>('districtClose');
    const districtGrid = getRequiredElement<HTMLDivElement>('districtGrid');

    const modalCard = card;
    const modalOverlay = overlay;
    const modalCloseBtn = closeBtn;
    let activeDistrictId: string | undefined;

    const districtGroup = getCouncilGroups().find((group) => group.label === 'Bydelsutvalg');
    const districtCouncils = districtGroup?.councils || [];
    const validDistrictIds = new Set(districtCouncils.map((council) => council.id));

    districtGrid.innerHTML = '';
    districtCouncils.forEach((council) => {
        const link = document.createElement('a');
        link.href = `council.html?${URL_PARAM.council}=${council.id}`;
        link.className = 'district-link';
        link.textContent = council.display;
        districtGrid.appendChild(link);
    });

    const districtLinks = Array.from(districtGrid.querySelectorAll<HTMLAnchorElement>('.district-link'));

    function getDistrictLinkById(districtId: string): HTMLAnchorElement | undefined {
        return districtLinks.find((link) => {
            const href = new URL(link.href, window.location.origin);
            return href.searchParams.get(URL_PARAM.council) === districtId;
        });
    }

    function syncUrlState(isOpen: boolean, districtId?: string): void {
        const params = getSearchParams();
        writeFlagParam(params, URL_PARAM.districtModal, isOpen);
        writeOptionalParam(
            params,
            URL_PARAM.district,
            isOpen && districtId && validDistrictIds.has(districtId) ? districtId : null,
        );
        replaceSearchParams(params);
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
            const districtId = href.searchParams.get(URL_PARAM.council);
            if (!districtId || !validDistrictIds.has(districtId)) return;
            activeDistrictId = districtId;
            syncUrlState(true, districtId);
        });
    });

    const deepLinkedDistrict = readParam(URL_PARAM.district);
    const shouldOpenFromUrl = readParam(URL_PARAM.districtModal) === '1' || Boolean(deepLinkedDistrict);

    if (shouldOpenFromUrl) {
        openModal(deepLinkedDistrict && validDistrictIds.has(deepLinkedDistrict) ? deepLinkedDistrict : undefined);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();
    initDistrictModal();
});
