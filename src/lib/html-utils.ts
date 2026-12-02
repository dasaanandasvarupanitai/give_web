const SAFE_STYLE_PROPS = new Set([
    "color",
    "background-color",
    "text-align",
    "font-size",
]);

const DANGEROUS_TAGS = new Set([
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "form",
    "meta",
    "link",
    "base",
]);

/**
 * Strips localhost origins from editor-saved URLs so internal routes work in all environments.
 */
export function normalizeInternalLinks(html: string): string {
    if (!html) return "";
    return html.replace(/https?:\/\/localhost(?::\d+)?/g, "");
}

/**
 * Filters an inline style string down to safe editorial formatting properties
 * (color, background-color, text-align, font-size) while discarding noisy paste styles.
 */
function filterSafeStyles(styleValue: string): string {
    const kept: string[] = [];
    for (const declaration of styleValue.split(";")) {
        const colonIdx = declaration.indexOf(":");
        if (colonIdx === -1) continue;
        const prop = declaration.slice(0, colonIdx).trim().toLowerCase();
        const val = declaration.slice(colonIdx + 1).trim();
        if (!SAFE_STYLE_PROPS.has(prop) || !val) continue;
        // Reject CSS url() or expression() in values
        if (/url\s*\(|expression\s*\(/i.test(val)) continue;
        kept.push(`${prop}: ${val}`);
    }
    return kept.join("; ");
}

/**
 * Cleans pasted/noisy inline styles from a DOM tree while preserving safe editorial formatting
 * (color, background-color, text-align, font-size) and unwrapping empty spans.
 */
function cleanElementTree(element: Element): void {
    const children = Array.from(element.children);
    for (const child of children) {
        if (DANGEROUS_TAGS.has(child.tagName.toLowerCase())) {
            child.remove();
            continue;
        }
        cleanElementTree(child);
    }

    // Strip event handlers (on*) and unsafe hrefs
    for (const attr of Array.from(element.attributes)) {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on")) {
            element.removeAttribute(attr.name);
        } else if (
            (name === "href" || name === "src") &&
            /^\s*(javascript|vbscript|data:text\/html):/i.test(attr.value)
        ) {
            element.removeAttribute(attr.name);
        } else if (name === "style") {
            const safe = filterSafeStyles(attr.value);
            if (safe) {
                element.setAttribute("style", safe);
            } else {
                element.removeAttribute("style");
            }
        }
    }

    // Unwrap spans that carry no remaining attributes
    if (
        element.tagName.toLowerCase() === "span" &&
        element.attributes.length === 0
    ) {
        const parent = element.parentNode;
        if (parent) {
            while (element.firstChild) {
                parent.insertBefore(element.firstChild, element);
            }
            parent.removeChild(element);
        }
    }
}

/**
 * SSR- and browser-safe HTML sanitizer for rich text content.
 * Removes dangerous tags/attributes/URIs and normalizes localhost links while preserving formatting.
 */
export function sanitizeRichHtml(html: string): string {
    if (!html) return "";
    const normalized = normalizeInternalLinks(html);

    if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
        const parser = new DOMParser();
        const doc = parser.parseFromString(normalized, "text/html");
        cleanElementTree(doc.body);
        return doc.body.innerHTML;
    }

    // SSR fallback: strip dangerous tags, on* handlers, and javascript: URIs
    return normalized
        .replace(/<(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\/\1>/gi, "")
        .replace(/<(meta|link|base)[^>]*\/?>/gi, "")
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html):[\s\S]*?\2/gi, '$1="#"');
}

/**
 * Extracts readable plain text from HTML while preserving word/line boundaries between blocks.
 */
export function htmlToPlainText(html: string): string {
    if (!html) return "";
    const spaced = html
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, " ");

    if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
        const doc = new DOMParser().parseFromString(spaced, "text/html");
        return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
    }

    return spaced
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Splits rich HTML into clean top-level block HTML strings (preserving headings, lists, colors, alignment).
 */
export function parseHtmlToParagraphs(html: string): string[] {
    if (!html) return [];

    const parser = new DOMParser();
    const doc = parser.parseFromString(normalizeInternalLinks(html), "text/html");
    const body = doc.body;

    cleanElementTree(body);

    if (body.children.length === 0 && body.textContent?.trim()) {
        return [body.innerHTML];
    }

    const results: string[] = [];

    Array.from(body.childNodes).forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
            results.push((node as Element).outerHTML);
        } else if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent?.trim();
            if (text) {
                results.push(`<p>${text}</p>`);
            }
        }
    });

    return results;
}
