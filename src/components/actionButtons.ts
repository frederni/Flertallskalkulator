/**
 * Update the visual state of select-all / clear-all buttons.
 */
export function updateActionButtons(
    selectAllBtn: HTMLButtonElement | null,
    clearAllBtn: HTMLButtonElement | null,
    totalCount: number,
    selectedCount: number,
): void {
    if (!selectAllBtn || !clearAllBtn) return;

    selectAllBtn.classList.toggle(
        'action-button-disabled',
        totalCount > 0 && selectedCount === totalCount,
    );
    clearAllBtn.classList.toggle('action-button-disabled', selectedCount === 0);
}
