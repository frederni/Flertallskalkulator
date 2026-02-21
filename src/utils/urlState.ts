export function getSearchParams(): URLSearchParams {
    return new URLSearchParams(window.location.search);
}

export function readListParam(name: string, separator: string = '|'): string[] {
    const value = getSearchParams().get(name);
    if (!value) return [];

    return value
        .split(separator)
        .map((item) => item.trim())
        .filter(Boolean);
}

export function writeListParam(
    params: URLSearchParams,
    name: string,
    values: string[],
    separator: string = '|',
): void {
    if (values.length === 0) {
        params.delete(name);
        return;
    }

    params.set(name, values.join(separator));
}

export function readParam(name: string): string | null {
    return getSearchParams().get(name);
}

export function writeOptionalParam(
    params: URLSearchParams,
    name: string,
    value?: string | null,
): void {
    if (!value) {
        params.delete(name);
        return;
    }

    params.set(name, value);
}

export function readFlagParam(name: string, trueValue: string = '1'): boolean {
    return readParam(name) === trueValue;
}

export function writeFlagParam(
    params: URLSearchParams,
    name: string,
    enabled: boolean,
    trueValue: string = '1',
): void {
    if (enabled) {
        params.set(name, trueValue);
        return;
    }

    params.delete(name);
}

export function replaceSearchParams(params: URLSearchParams): void {
    const url = new URL(window.location.href);
    const nextSearch = params.toString();
    url.search = nextSearch ? `?${nextSearch}` : '';
    window.history.replaceState({}, '', url.toString());
}