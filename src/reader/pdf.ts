import { GlobalWorkerOptions, TextLayer, getDocument, type RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

export interface PageRender {
    // the page's pixels, or null when cancelled
    done: Promise<ImageData | null>;
    cancel(): void;
}

// Renders page 1 of a single-page PDF at `cssWidth` CSS pixels (sharp on
// high-density screens) and lays its text out in `textLayer`. The pixels come
// back unthemed, from a canvas never shown, so a half-drawn page never appears.
export function renderPage(data: Uint8Array, textLayer: HTMLDivElement, cssWidth: number): PageRender {
    // pdf.js moves the buffer it gets to its worker, so it gets a copy
    const loading = getDocument({ data: data.slice() });
    let cancelled = false;
    let task: RenderTask | undefined;
    let text: TextLayer | undefined;

    const done = (async () => {
        const doc = await loading.promise;
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: cssWidth / page.getViewport({ scale: 1 }).width });
        if (cancelled) return null;

        const ratio = window.devicePixelRatio || 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        task = page.render({ canvas, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] });

        textLayer.replaceChildren();
        textLayer.style.setProperty("--total-scale-factor", String(viewport.scale));
        text = new TextLayer({ textContentSource: page.streamTextContent(), container: textLayer, viewport });

        await Promise.all([task.promise, text.render()]);
        // the cover that keeps a selection from jumping (see selection.ts)
        const end = document.createElement("div");
        end.className = "endOfContent";
        textLayer.append(end);
        return canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    })().catch((err: unknown) => {
        // Cancelling makes the pending steps reject; that is not a failure
        if (cancelled) return null;
        throw err;
    });

    return {
        done,
        cancel() {
            cancelled = true;
            task?.cancel();
            text?.cancel();
            loading.destroy();
        },
    };
}
