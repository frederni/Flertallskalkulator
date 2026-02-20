import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/home.css';
import { initNavigation } from '../components/navigation';
import { initFooter } from '../components/footer';

function initDistrictModal(): void {
    const card = document.getElementById('bydelsCard');
    const overlay = document.getElementById('districtOverlay');
    const closeBtn = document.getElementById('districtClose');

    if (!card || !overlay || !closeBtn) return;

    card.addEventListener('click', () => {
        overlay.classList.add('active');
    });

    closeBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.classList.remove('active');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            overlay.classList.remove('active');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFooter();
    initDistrictModal();
});
