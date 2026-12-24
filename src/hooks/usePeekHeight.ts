import { useLayoutEffect, useState, type RefObject } from "react";

// The height that shows a list's first `shown` items whole and the top half of the next one,
// so the cut item says the list goes on. Undefined while the list holds no more than `shown`.
// Measured rather than computed: how far each item wraps depends on the width and the font
// size. The list must be positioned (`relative`), since offsetTop counts from there.
export function usePeekHeight(listRef: RefObject<HTMLElement | null>, shown: number, count: number) {
    const [height, setHeight] = useState<number>();

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list || count <= shown) {
            setHeight(undefined);
            return;
        }

        // A size change in any item up to the cut one moves the cut. The observer also
        // reports each item once on observe, which gives the first measurement before paint.
        const items = Array.from(list.children).slice(0, shown + 1) as HTMLElement[];
        const next = items[shown];
        const observer = new ResizeObserver(() => setHeight(next.offsetTop + next.offsetHeight / 2));
        items.forEach((item) => observer.observe(item));

        return () => observer.disconnect();
    }, [listRef, shown, count]);

    return height;
}
