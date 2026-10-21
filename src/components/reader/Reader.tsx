import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { usePreferences } from "../../context/PreferencesContext";
import { useUI } from "../../i18n/ui";
import { fitPage, isDoubleTap, isTap, isTwoUp, swipeDir, zoneAt, type Tap, type Zone } from "../../reader/layout";
import { acknowledgeNotice, markNoticeShown, shouldShowNotice } from "../../reader/notice";
import { loadPage, savePage } from "../../reader/position";
import { guardSelection } from "../../reader/selection";
import { parsePage, spreadOf, step } from "../../reader/spread";
import { SHEET_COLORS } from "../../reader/themes";
import { usePages } from "../../reader/usePages";
import type { WorkManifest } from "../../types";
import { ReaderPage } from "./ReaderPage";

// Height of the control row under the pages
const CONTROLS_HEIGHT = 48;
// Room kept under the control row for the focus mode notice while it shows
const NOTICE_HEIGHT = 48;
// Width of the strip beside each edge of the pages that holds a turn arrow
const GUTTER = 32;

interface ReaderProps {
    manifest: WorkManifest;
}

// Default export so it lazy-loads: pdf.js is only downloaded on a work page.
export default function Reader({ manifest }: ReaderProps) {
    const ui = useUI();
    const { theme } = usePreferences();
    const count = manifest.pageCount;
    const boxRef = useRef<HTMLDivElement>(null);
    // the pages' room: the box's width, and the screen's height below the box's top
    const [room, setRoom] = useState<{ width: number; height: number } | null>(null);
    const [page, setPage] = useState(() => loadPage(manifest.slug, count));
    // the side zone under the mouse, for the arrows beside the pages
    const [hover, setHover] = useState<Zone>(0);
    // where a touch on the pages began, until it ends as a tap, a swipe or neither
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    // the last tap, waiting for a second one to make a double tap
    const lastTap = useRef<Tap | null>(null);
    // what last pressed the pages: touch makes its own double taps, so the browser's double click is skipped
    const pointerType = useRef("");
    // focus mode: the rest of the page fades out around the reader
    const [focus, setFocus] = useState(false);
    const [notice, setNotice] = useState(shouldShowNotice);
    // the counter turns into a page number field while editing
    const [editing, setEditing] = useState(false);
    const counterRef = useRef<HTMLButtonElement>(null);
    // set when the field is left from the keyboard, so focus returns to the counter
    const refocus = useRef(false);
    const [failed, setFailed] = useState(false);
    const fail = useCallback(() => setFailed(true), []);

    useEffect(() => {
        const el = boxRef.current;
        if (!el) return;
        const measure = () => {
            const top = el.getBoundingClientRect().top + window.scrollY;
            const below = CONTROLS_HEIGHT + (notice ? NOTICE_HEIGHT : 0);
            setRoom({ width: el.clientWidth, height: window.innerHeight - top - below });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        window.addEventListener("resize", measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [notice]);

    useEffect(() => guardSelection(boxRef.current!), []);

    const twoUp = room ? isTwoUp(room.width, room.height) : false;
    const spread = spreadOf(page, count, twoUp);
    const [first, last] = [spread.pages[0], spread.pages[spread.pages.length - 1]];
    const pages = usePages(manifest, first, last, fail);
    const turn = (dir: -1 | 1) => setPage((p) => step(p, count, twoUp, dir));

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            // arrows move the caret in the page number field
            if (e.target instanceof HTMLInputElement) return;
            const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (dir !== 0) setPage((p) => step(p, count, twoUp, dir));
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [count, twoUp]);

    useEffect(() => savePage(manifest.slug, page), [manifest.slug, page]);

    useEffect(() => {
        if (notice) markNoticeShown();
    }, [notice]);

    useEffect(() => {
        if (!focus) return;
        const root = document.documentElement;
        root.setAttribute("data-focus", "");
        function onKey(e: KeyboardEvent) {
            // Esc in the page number field only closes the field
            if (e.key === "Escape" && !(e.target instanceof HTMLInputElement)) setFocus(false);
        }
        window.addEventListener("keydown", onKey);
        return () => {
            root.removeAttribute("data-focus");
            window.removeEventListener("keydown", onKey);
        };
    }, [focus]);

    useEffect(() => {
        if (editing || !refocus.current) return;
        refocus.current = false;
        counterRef.current?.focus();
    }, [editing]);

    const size = room && fitPage(room.width, room.height, manifest.pageSize, twoUp);
    const colors = SHEET_COLORS[theme];
    const shown = first === last ? `${first}` : `${first}–${last}`;
    // the directions there is a page to turn to
    const dirs = ([-1, 1] as const).filter((dir) => (dir === -1 ? first > 1 : last < count));
    // an empty page's width keeps a lone page on its side of the spine
    const blank = size && <div style={{ width: size.width }} />;

    // The arrows hang outside the pages but are children of their frame, so
    // moving onto one keeps the mouse "over" the frame and the arrow in view
    function onFrameMouseMove(e: MouseEvent<HTMLElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        setHover(zoneAt(e.clientX - rect.left, rect.width));
    }

    function dismissNotice() {
        acknowledgeNotice();
        setNotice(false);
    }

    // using focus mode once is as good as reading the notice
    function toggleFocus() {
        setFocus((f) => !f);
        if (notice) dismissNotice();
    }

    // Focus mode toggles only from the middle zone; the outer quarters belong to turning
    function inMiddle(e: MouseEvent<HTMLElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        return zoneAt(e.clientX - rect.left, rect.width) === 0;
    }

    // the second press of a double click would select a word there
    function onFrameMouseDown(e: MouseEvent<HTMLElement>) {
        if (e.detail > 1 && inMiddle(e)) e.preventDefault();
    }

    function onFrameDoubleClick(e: MouseEvent<HTMLElement>) {
        if (pointerType.current !== "touch" && inMiddle(e)) toggleFocus();
    }

    // Touch only: a mouse drag over the pages selects text. The browser keeps
    // vertical scrolling and pinch zoom (touch-action) and cancels the touch
    // when it takes it over, so only taps and sideways moves reach the end here.
    function onFramePointerDown(e: PointerEvent<HTMLElement>) {
        pointerType.current = e.pointerType;
        touchStart.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    }

    function onFramePointerUp(e: PointerEvent<HTMLElement>) {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const [dx, dy] = [e.clientX - start.x, e.clientY - start.y];
        if (isTap(dx, dy)) {
            const tap = { x: e.clientX, y: e.clientY, time: e.timeStamp };
            const double = isDoubleTap(lastTap.current, tap);
            lastTap.current = double ? null : tap;
            if (double && inMiddle(e)) toggleFocus();
            return;
        }
        // a passage selected on the pages keeps them still until it is cleared
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && e.currentTarget.contains(selection.anchorNode)) return;
        const dir = swipeDir(dx, dy);
        if (dir !== 0) turn(dir);
    }

    return (
        <div translate="no" role="region" aria-label={ui.reader.region} className="px-3 sm:px-16 pt-6">
            <div ref={boxRef} className="flex flex-col items-center">
                {failed ? (
                    <p className="py-16 text-f-sm text-c-muted">{ui.reader.error}</p>
                ) : size && (
                    <>
                        <div className="flex">
                            {spread.lone === "right" && blank}
                            <div
                                className="relative flex touch-pan-y touch-pinch-zoom"
                                style={{
                                    background: colors.bg,
                                    boxShadow: `0 0 0 1px ${colors.edge}, 0 8px 24px -12px var(--color-overlay)`,
                                    "--reader-fg": colors.fg,
                                } as CSSProperties}
                                onMouseMove={onFrameMouseMove}
                                onMouseLeave={() => setHover(0)}
                                onMouseDown={onFrameMouseDown}
                                onDoubleClick={onFrameDoubleClick}
                                onPointerDown={onFramePointerDown}
                                onPointerUp={onFramePointerUp}
                                onPointerCancel={() => (touchStart.current = null)}
                            >
                                {spread.pages.map((p) => (
                                    <ReaderPage
                                        key={p}
                                        page={p}
                                        data={pages.get(p) ?? null}
                                        width={size.width}
                                        height={size.height}
                                        theme={theme}
                                        onError={fail}
                                    />
                                ))}
                                {spread.pages.length === 2 && (
                                    <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px pointer-events-none" style={{ background: colors.edge }} />
                                )}
                                {/* mouse only: touch swipes, and the control row below serves screen readers */}
                                {dirs.map((dir) => (
                                    <button
                                        key={dir}
                                        tabIndex={-1}
                                        aria-hidden="true"
                                        onClick={() => turn(dir)}
                                        className={`absolute inset-y-0 flex items-center justify-center text-f-lg text-c-muted hover:text-c-neon [@media(hover:none)]:hidden ${dir === -1 ? "right-full" : "left-full"} ${hover === dir ? "" : "opacity-0"}`}
                                        style={{ width: GUTTER }}
                                    >
                                        {dir === -1 ? "‹" : "›"}
                                    </button>
                                ))}
                            </div>
                            {spread.lone === "left" && blank}
                        </div>
                        {/* the book's width, so the counter sits under its centre */}
                        <div
                            className="flex items-center justify-center gap-4 text-f-xs tracking-[0.08em] text-c-muted"
                            style={{ width: twoUp ? 2 * size.width : size.width, height: CONTROLS_HEIGHT }}
                        >
                            <button aria-label={ui.reader.prev} disabled={first === 1} onClick={() => turn(-1)} className="text-f-lg hover:text-c-neon disabled:opacity-30 disabled:hover:text-c-muted">
                                ‹
                            </button>
                            {editing ? (
                                // Enter and leaving the field jump; Esc puts the
                                // current page back first, so its jump stays put
                                <span className="tabular-nums">
                                    <input
                                        autoFocus
                                        inputMode="numeric"
                                        aria-label={ui.reader.pageNumber}
                                        defaultValue={first}
                                        onFocus={(e) => e.currentTarget.select()}
                                        onKeyDown={(e) => {
                                            if (e.key !== "Enter" && e.key !== "Escape") return;
                                            if (e.key === "Escape") e.currentTarget.value = String(first);
                                            refocus.current = true;
                                            e.currentTarget.blur();
                                        }}
                                        onBlur={(e) => {
                                            const target = parsePage(e.currentTarget.value, count);
                                            if (target) setPage(target);
                                            setEditing(false);
                                        }}
                                        className="bg-transparent border-b border-c-neon text-center text-c-text focus:outline-none"
                                        style={{ width: `${String(count).length + 1}ch` }}
                                    />
                                    {" "}/ {count}
                                </span>
                            ) : (
                                <button ref={counterRef} aria-label={ui.reader.jump(shown, count)} onClick={() => setEditing(true)} className="tabular-nums hover:text-c-neon">
                                    {shown} / {count}
                                </button>
                            )}
                            <button aria-label={ui.reader.next} disabled={last === count} onClick={() => turn(1)} className="text-f-lg hover:text-c-neon disabled:opacity-30 disabled:hover:text-c-muted">
                                ›
                            </button>
                        </div>
                        {notice && (
                            <p
                                className="flex flex-wrap items-center justify-center gap-x-3 px-2 text-center text-f-xs text-c-muted"
                                style={{ maxWidth: twoUp ? 2 * size.width : size.width, minHeight: NOTICE_HEIGHT }}
                            >
                                <span className="[@media(hover:none)]:hidden">{ui.reader.focusMouse}</span>
                                <span className="hidden [@media(hover:none)]:inline">{ui.reader.focusTouch}</span>
                                <button onClick={dismissNotice} className="text-c-neon hover:underline">
                                    {ui.reader.ok}
                                </button>
                            </p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
