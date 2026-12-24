// For a list that scrolls inside the page: the scrollbar keeps its space but shows only
// on hover or keyboard focus, since only the interested need it.
export const HOVER_SCROLLBAR =
    "[scrollbar-color:transparent_transparent] " +
    "hover:[scrollbar-color:var(--color-text-muted)_transparent] " +
    "focus-within:[scrollbar-color:var(--color-text-muted)_transparent]";
