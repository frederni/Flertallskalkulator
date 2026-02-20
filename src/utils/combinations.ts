/** Generate all combinations of arr of size >= 2 */
export function getCombinations<T>(arr: T[]): T[][] {
    const result: T[][] = [];
    const n = arr.length;

    for (let size = 2; size <= n; size++) {
        function findCombos(start: number, current: T[]): void {
            if (current.length === size) {
                result.push([...current]);
                return;
            }
            for (let i = start; i < n; i++) {
                current.push(arr[i]);
                findCombos(i + 1, current);
                current.pop();
            }
        }
        findCombos(0, []);
    }

    return result;
}
