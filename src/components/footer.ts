import { getOptionalBySelector, getOptionalElement } from '../utils/dom';

export function initFooter(): void {
    const footer = getOptionalElement<HTMLElement>('siteFooter') ?? getOptionalBySelector<HTMLElement>('footer');
    if (!footer) return;

    footer.innerHTML = `
        <div class="footer-line">
            <i class="fa-brands fa-github footer-icon"></i>
            Laget av <a href="https://github.com/frederni" target="_blank" rel="noopener noreferrer">@frederni</a>
        </div>
        <div class="footer-line footer-muted">
            Til bruk for informasjonsformål. Data kan inneholde feil.
        </div>
    `;
}
