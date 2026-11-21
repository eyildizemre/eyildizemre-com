import type { Localized, SidebarItem } from "../types";

const isString = (value: unknown): value is string => typeof value === "string";

function isLocalized(value: unknown): value is Localized {
    if (typeof value !== "object" || value === null) return false;
    const l = value as Record<string, unknown>;
    return isString(l.tr) && isString(l.en);
}

function isSidebarItem(value: unknown): value is SidebarItem {
    if (!isLocalized(value)) return false;
    const item = value as Record<string, unknown>;
    return isString(item.key)
        && Array.isArray(item.children) && item.children.every(isLocalized);
}

// Anything that isn't a list of menu items is rejected as a whole
export function parseSidebar(data: unknown): SidebarItem[] | null {
    return Array.isArray(data) && data.every(isSidebarItem) ? data : null;
}
