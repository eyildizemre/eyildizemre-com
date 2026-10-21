// Keeps a mouse selection on the pages from jumping. A text layer has nothing
// to select between and below its lines, so a drag into those gaps lets the
// browser run the selection on to the end of the page. While a layer is being
// selected, its unselectable .endOfContent covers it and catches the drag
// instead. This is pdf.js's own viewer's approach (TextLayerBuilder), in the
// form Firefox and current Chromium need.
export function guardSelection(root: HTMLElement): () => void {
    const abort = new AbortController();
    const { signal } = abort;
    const layers = () => root.querySelectorAll<HTMLElement>(".textLayer");
    const reset = () => layers().forEach((layer) => layer.classList.remove("selecting"));
    let pointerDown = false;

    root.addEventListener("mousedown", (e) => {
        (e.target as Element).closest(".textLayer")?.classList.add("selecting");
    }, { signal });
    document.addEventListener("pointerdown", () => { pointerDown = true; }, { signal });
    document.addEventListener("pointerup", () => {
        pointerDown = false;
        reset();
    }, { signal });
    window.addEventListener("blur", () => {
        pointerDown = false;
        reset();
    }, { signal });
    // a selection made from the keyboard needs no cover once the key is up
    document.addEventListener("keyup", () => { if (!pointerDown) reset(); }, { signal });
    // a selection running on to the other page of a spread covers that page too
    document.addEventListener("selectionchange", () => {
        const selection = document.getSelection();
        if (!selection || selection.rangeCount === 0) return reset();
        const range = selection.getRangeAt(0);
        layers().forEach((layer) => layer.classList.toggle("selecting", range.intersectsNode(layer)));
    }, { signal });

    return () => abort.abort();
}
