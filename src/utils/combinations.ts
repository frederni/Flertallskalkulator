export interface CombinationOptions {
    minSize?: number;
    maxSize?: number;
}

/** Generate all combinations of arr between minSize and maxSize */
export function getCombinations<T>(arr: T[], options: CombinationOptions = {}): T[][] {
    const result: T[][] = [];
    const n = arr.length;
    const minSize = Math.max(2, options.minSize ?? 2);
    const maxSize = Math.min(n, options.maxSize ?? n);

    if (minSize > maxSize || n < 2) {
        return result;
    }

    for (let size = minSize; size <= maxSize; size++) {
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
