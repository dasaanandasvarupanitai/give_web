"use client";

import * as React from "react";
import { sanitizeRichHtml } from "@/lib/html-utils";
import { cn } from "@/lib/utils";

/**
 * Shared Tailwind/CSS typography & list rules used identically by the editor,
 * live preview, course pages, testimonial cards/modals, and about pages.
 */
export const RICH_TEXT_BASE_CLASSES = [
    "max-w-none break-words text-foreground/90",
    // Paragraphs & preserved blank lines (e.g. double-Enter in editor)
    "[&_p]:mb-3 [&_p:last-child]:mb-0 [&_p]:leading-relaxed",
    "[&_p:empty]:before:content-['\\00a0'] [&_p:empty]:block",
    "[&_div]:leading-relaxed",
    // Headings
    "[&_h1]:text-2xl sm:[&_h1]:text-3xl [&_h1]:font-headline [&_h1]:font-bold [&_h1]:mt-5 [&_h1]:mb-3 [&_h1:first-child]:mt-0 [&_h1]:text-foreground",
    "[&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:font-headline [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2.5 [&_h2:first-child]:mt-0 [&_h2]:text-foreground",
    "[&_h3]:text-lg sm:[&_h3]:text-xl [&_h3]:font-headline [&_h3]:font-semibold [&_h3]:mt-3.5 [&_h3]:mb-2 [&_h3:first-child]:mt-0 [&_h3]:text-foreground",
    // Inline formatting
    "[&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline [&_s]:line-through",
    "[&_mark]:rounded [&_mark]:px-1 [&_mark]:py-0.5",
    "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a]:font-medium hover:[&_a]:text-primary/80",
    // Bullet & numbered lists (reset inner <p> margins produced by TipTap)
    "[&_ul:not(.checklist):not([data-type='taskList'])]:list-disc [&_ul:not(.checklist):not([data-type='taskList'])]:ps-6 [&_ul:not(.checklist):not([data-type='taskList'])]:my-3 [&_ul:not(.checklist):not([data-type='taskList'])]:space-y-1.5",
    "[&_ol]:list-decimal [&_ol]:ps-6 [&_ol]:my-3 [&_ol]:space-y-1.5",
    "[&_li>p]:mb-1 [&_li>p:last-child]:mb-0",
    // Legacy checklists (<ul class="checklist">)
    "[&_ul.checklist]:list-none [&_ul.checklist]:ps-0 [&_ul.checklist]:my-3 [&_ul.checklist]:space-y-1.5",
    "[&_ul.checklist>li]:relative [&_ul.checklist>li]:ps-6 [&_ul.checklist>li]:before:content-['✔'] [&_ul.checklist>li]:before:text-primary [&_ul.checklist>li]:before:font-bold [&_ul.checklist>li]:before:absolute [&_ul.checklist>li]:before:left-0 [&_ul.checklist>li]:before:top-0",
    // TipTap task lists (<ul data-type="taskList">)
    "[&_ul[data-type='taskList']]:list-none [&_ul[data-type='taskList']]:ps-0 [&_ul[data-type='taskList']]:my-3 [&_ul[data-type='taskList']]:space-y-1.5",
    "[&_ul[data-type='taskList']_li]:flex [&_ul[data-type='taskList']_li]:items-start [&_ul[data-type='taskList']_li]:gap-2.5",
    "[&_ul[data-type='taskList']_li>label]:flex [&_ul[data-type='taskList']_li>label]:items-center [&_ul[data-type='taskList']_li>label]:pt-1 [&_ul[data-type='taskList']_li>label]:select-none",
    "[&_ul[data-type='taskList']_li>label>input]:h-4 [&_ul[data-type='taskList']_li>label>input]:w-4 [&_ul[data-type='taskList']_li>label>input]:accent-primary [&_ul[data-type='taskList']_li>label>input]:rounded",
    "[&_ul[data-type='taskList']_li>div]:flex-1 [&_ul[data-type='taskList']_li>div]:min-w-0",
    "[&_ul[data-type='taskList']_li[data-checked='true']>div]:line-through [&_ul[data-type='taskList']_li[data-checked='true']>div]:text-muted-foreground",
    // Blockquote & divider
    "[&_blockquote]:border-l-4 [&_blockquote]:border-primary/50 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-3 [&_blockquote]:text-muted-foreground",
    "[&_hr]:my-4 [&_hr]:border-border/60",
].join(" ");

export const RICH_TEXT_COMPACT_CLASSES = [
    "text-sm sm:text-base text-muted-foreground",
    "[&_p]:mb-2 [&_p:last-child]:mb-0 [&_p]:leading-relaxed",
    "[&_h1]:text-base sm:[&_h1]:text-lg [&_h1]:mt-2 [&_h1]:mb-1.5",
    "[&_h2]:text-sm sm:[&_h2]:text-base [&_h2]:mt-2 [&_h2]:mb-1",
    "[&_h3]:text-sm sm:[&_h3]:text-base [&_h3]:mt-1.5 [&_h3]:mb-1",
    "[&_ul:not(.checklist):not([data-type='taskList'])]:my-1.5 [&_ul:not(.checklist):not([data-type='taskList'])]:space-y-1",
    "[&_ol]:my-1.5 [&_ol]:space-y-1",
    "[&_ul.checklist]:my-1.5 [&_ul.checklist]:space-y-1",
    "[&_ul[data-type='taskList']]:my-1.5 [&_ul[data-type='taskList']]:space-y-1",
    "[&_blockquote]:my-2",
    "[&_hr]:my-2",
].join(" ");

interface RichTextContentProps {
    html: string;
    variant?: "default" | "compact";
    className?: string;
}

export function RichTextContent({
    html,
    variant = "default",
    className,
}: RichTextContentProps) {
    const cleanHtml = React.useMemo(() => sanitizeRichHtml(html), [html]);

    return (
        <div
            className={cn(
                RICH_TEXT_BASE_CLASSES,
                variant === "compact"
                    ? cn(RICH_TEXT_COMPACT_CLASSES, "[&_ul[data-type='taskList']_input]:pointer-events-none")
                    : "text-sm sm:text-base [&_ul[data-type='taskList']_input]:pointer-events-none",
                className
            )}
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
    );
}
