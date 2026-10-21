import { useEffect, useRef, useState } from "react";
import { useUI } from "../../i18n/ui";
import { renderPage } from "../../reader/pdf";
import type { Theme } from "../../context/PreferencesContext";
import { SHEET_COLORS, duotone } from "../../reader/themes";

interface ReaderPageProps {
    page: number;
    // null until the page file arrives; the page shows empty meanwhile
    data: Uint8Array | null;
    width: number;
    height: number;
    theme: Theme;
    onError: () => void;
}

export function ReaderPage({ page, data, width, height, theme, onError }: ReaderPageProps) {
    const ui = useUI();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textRef = useRef<HTMLDivElement>(null);
    // the rendered page before theming, so a theme change only recolours it
    const [source, setSource] = useState<ImageData | null>(null);

    useEffect(() => {
        if (!data || !textRef.current) return;
        const render = renderPage(data, textRef.current, width);
        render.done
            .then((image) => { if (image) setSource(image); })
            .catch((err: unknown) => {
                console.error(err);
                onError();
            });
        return render.cancel;
    }, [data, width, onError]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !source) return;
        const { bg, fg } = SHEET_COLORS[theme];
        const themed = new ImageData(source.width, source.height);
        duotone(source.data, themed.data, bg, fg);
        canvas.width = source.width;
        canvas.height = source.height;
        // CSS size from the pixel size, so the canvas is never stretched; a
        // stretch of even one pixel resamples the whole page and blurs it
        const ratio = window.devicePixelRatio || 1;
        canvas.style.width = `${source.width / ratio}px`;
        canvas.style.height = `${source.height / ratio}px`;
        canvas.getContext("2d")!.putImageData(themed, 0, 0);
    }, [source, theme]);

    return (
        <section aria-label={ui.reader.page(page)} className="relative" style={{ width, height }}>
            {/* the page as seen; the text layer above it is what screen readers read */}
            <canvas ref={canvasRef} aria-hidden="true" className="absolute left-0 top-0" />
            <div ref={textRef} className="textLayer" />
        </section>
    );
}
