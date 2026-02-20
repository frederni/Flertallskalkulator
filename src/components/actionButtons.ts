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

    selectAllBtn.style.backgroundColor =
        totalCount > 0 && selectedCount === totalCount ? '#253325' : '#539760';
    clearAllBtn.style.backgroundColor =
        selectedCount === 0 ? '#253325' : '#539760';
}
