import { usePreferences } from "../context/PreferencesContext";
import type { Lang } from "../types";

const tr = {
    nav: { home: "ana sayfa", works: "projeler", code: "kod", about: "hakkımda" },
    // The tab's title; nav's lowercase names would run into the site's name there
    titles: { home: "Ana sayfa", works: "Projeler", code: "Kod", about: "Hakkımda" },
    theme: { toSepia: "◐ sepya", toDark: "◑ koyu" },
    sidebar: { menu: "menü", soon: "yakında" },
    backToTop: "Başa dön",
    home: {
        currentProjects: "güncel projeler",
    },
    heatmap: {
        title: "COMMIT ETKİNLİĞİ",
        days: ["", "Pzt", "", "Çar", "", "Cum", ""],
        less: "Az",
        more: "Çok",
        total: (n: number) => `Son bir yılda ${n} katkı`,
        tooltipNone: (date: string) => `${date} tarihinde katkı yok`,
        tooltipSome: (date: string, n: number) => `${date} tarihinde ${n} katkı`,
        fallback: "Heatmap'i getirmeye çalışıyoruz ama gelmiyor...",
    },
    commits: {
        title: "SON COMMIT'LER",
        fallback: "Son commit'leri getirmeye çalışıyoruz ama gelmiyorlar...",
    },
    aria: {
        sidebar: "Kenar menüsü",
        mobileNav: "Mobil navigasyon",
        discoverMenu: "Keşif menüsü",
    },
    works: {
        viewMore: "devamını görüntüle",
    },
    code: {
        details: "Detaylar",
        fallback: "Güncel repo bilgileri çekilemedi, jeneratör devreye alınıyor...",
    },
    codedetail: {
        placeholder: "GitHub'dan veri çekilemiyor. Doğrudan GitHub'da görüntüleyebilirsiniz.",
    },
    content: {
        unavailable: "Şu an yüklenemedi. Biraz sonra tekrar dene.",
    },
    reader: {
        region: "Okuyucu",
        page: (n: number) => `Sayfa ${n}`,
        prev: "Önceki sayfa",
        next: "Sonraki sayfa",
        // the counter, which turns into a page number field when pressed
        jump: (at: string, count: number) => `Sayfa ${at} / ${count}, sayfaya git`,
        pageNumber: "Sayfa numarası",
        // the focus mode notice: a mouse and a touch wording, and its button
        focusMouse: "Odak moduna geçmek için sayfanın ortasına iki kez tıklayınız. Çıkmak için yine iki kez tıklayabilir veya Esc'ye basabilirsiniz.",
        focusTouch: "Odak moduna geçmek için sayfanın ortasına iki kez dokununuz. Çıkmak için yine iki kez dokunabilirsiniz.",
        ok: "Tamam",
        error: "Bir sorun oluştu",
    },
    notFound: {
        message: "Buralar hâlen dutluk anlaşılan...\nEn iyisi geri dön.",
        home: "← ana sayfa",
    },
    about: {
        contact: {
            heading: "İletişim",
            name: "Ad",
            email: "E-posta",
            message: "Mesaj",
            send: "Gönder",
            success: "Teşekkürler — bu bir demo, mesaj aslında gönderilmedi.",
            required: "Bu alan zorunlu",
            invalidEmail: "Geçerli bir e-posta gir",
            demoNote: "Demo: form yalnızca doğrulama yapar, mesaj göndermez.",
        },
    },
};

// Typed as the Turkish dictionary: a key missing or misshapen in English fails to compile
type UIStrings = typeof tr;

const en: UIStrings = {
    nav: { home: "home", works: "works", code: "code", about: "about" },
    titles: { home: "Home", works: "Works", code: "Code", about: "About" },
    theme: { toSepia: "◐ sepia", toDark: "◑ dark" },
    sidebar: { menu: "menu", soon: "soon" },
    backToTop: "Back to top",
    home: {
        currentProjects: "current projects",
    },
    heatmap: {
        title: "COMMIT ACTIVITY",
        days: ["", "Mon", "", "Wed", "", "Fri", ""],
        less: "Less",
        more: "More",
        total: (n) => `${n} contributions in the last year`,
        tooltipNone: (date) => `No contributions on ${date}`,
        tooltipSome: (date, n) => `${n} contribution${n !== 1 ? "s" : ""} on ${date}`,
        fallback: "We're trying to fetch the heatmap, but it won't come...",
    },
    commits: {
        title: "RECENT COMMITS",
        fallback: "We're trying to fetch the recent commits, but they won't come...",
    },
    aria: {
        sidebar: "Sidebar",
        mobileNav: "Mobile navigation",
        discoverMenu: "Discovery menu",
    },
    works: {
        viewMore: "view more",
    },
    code: {
        details: "Details",
        fallback: "Failed to fetch repo information, falling back to generator...",
    },
    codedetail: {
        placeholder: "Can't fetch data from GitHub. You can view it in GitHub.",
    },
    content: {
        unavailable: "Couldn't load this right now. Please try again later.",
    },
    reader: {
        region: "Reader",
        page: (n: number) => `Page ${n}`,
        prev: "Previous page",
        next: "Next page",
        jump: (at: string, count: number) => `Page ${at} of ${count}, go to page`,
        pageNumber: "Page number",
        focusMouse: "To enter focus mode, click the middle of the page twice. To leave it, click twice again or press Esc.",
        focusTouch: "To enter focus mode, tap the middle of the page twice. To leave it, tap twice again.",
        ok: "OK",
        error: "Something went wrong",
    },
    notFound: {
        message: "Looks like nothing's been built here yet...\nBest to head back.",
        home: "← home",
    },
    about: {
        contact: {
            heading: "Contact",
            name: "Name",
            email: "Email",
            message: "Message",
            send: "Send",
            success: "Thanks — this is a demo, the message wasn't actually sent.",
            required: "This field is required",
            invalidEmail: "Enter a valid email",
            demoNote: "Demo: the form only validates; it doesn't send.",
        },
    },
};

export const UI: Record<Lang, UIStrings> = { tr, en };

export function useUI() {
    const { lang } = usePreferences();
    return UI[lang] ?? UI.en;
}