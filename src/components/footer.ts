export function initFooter(): void {
    const footer = document.getElementById('siteFooter') ?? document.querySelector('footer');
    if (!footer) return;

    footer.innerHTML = `
        <div class="footer-line">
            <i class="fa-brands fa-github footer-icon"></i>
            Laget av <a href="https://github.com/frederni" target="_blank">@frederni</a>
        </div>
        <div class="footer-line footer-muted">
            Til bruk for informasjonsformål. Data kan inneholde feil.
        </div>
    `;
}
