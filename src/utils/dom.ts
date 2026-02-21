export function getRequiredElement<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Missing required element with id: ${id}`);
    }

    return element as T;
}

export function getOptionalElement<T extends HTMLElement>(id: string): T | null {
    const element = document.getElementById(id);
    return (element as T | null) ?? null;
}

export function getRequiredBySelector<T extends Element>(selector: string): T {
    const element = document.querySelector(selector);
    if (!element) {
        throw new Error(`Missing required element with selector: ${selector}`);
    }

    return element as T;
}

export function getOptionalBySelector<T extends Element>(selector: string): T | null {
    const element = document.querySelector(selector);
    return (element as T | null) ?? null;
}

export function getOptionalByDataAttribute<T extends Element>(
    attribute: string,
    value: string,
): T | null {
    const safeValue = CSS.escape(value);
    const selector = `[data-${attribute}="${safeValue}"]`;
    return getOptionalBySelector<T>(selector);
}

export function getRequiredDatasetValue(element: HTMLElement, key: string): string {
    const value = element.dataset[key];
    if (!value) {
        throw new Error(`Missing required data attribute: data-${key}`);
    }

    return value;
}