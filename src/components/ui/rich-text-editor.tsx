"use client";

import * as React from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import BulletList from "@tiptap/extension-bullet-list";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Placeholder from "@tiptap/extension-placeholder";
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    CheckSquare,
    Eraser,
    Eye,
    Highlighter,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Maximize2,
    Minimize2,
    Minus,
    Palette,
    Pencil,
    Quote,
    Redo2,
    Strikethrough,
    Underline as UnderlineIcon,
    Undo2,
    Unlink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RICH_TEXT_BASE_CLASSES, RichTextContent } from "@/components/ui/rich-text-content";
import { sanitizeRichHtml } from "@/lib/html-utils";
import { cn } from "@/lib/utils";

/**
 * Preserves legacy <ul class="checklist"> alongside standard bullet lists.
 */
const ChecklistAwareBulletList = BulletList.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            class: {
                default: null,
                parseHTML: (element) => element.getAttribute("class"),
                renderHTML: (attributes) =>
                    attributes.class ? { class: attributes.class } : {},
            },
        };
    },
});

const TEXT_COLOR_PRESETS = [
    { label: "Default", value: "" },
    { label: "Dark Coffee", value: "#4B2E1E" },
    { label: "Dark Navy", value: "#0A2463" },
    { label: "Primary Orange", value: "#EA580C" },
    { label: "Crimson", value: "#DC2626" },
    { label: "Forest Green", value: "#15803D" },
    { label: "Muted Gray", value: "#52525B" },
];

const HIGHLIGHT_PRESETS = [
    { label: "None", value: "" },
    { label: "Warm Gold", value: "#FEF08A" },
    { label: "Soft Peach", value: "#FFEDD5" },
    { label: "Soft Mint", value: "#DCFCE7" },
    { label: "Soft Sky", value: "#DBEAFE" },
];

const FONT_SIZES = ["12px", "14px", "16px", "18px", "20px", "24px", "30px"];

export type RichTextEditorProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    /** Optional custom preview renderer (e.g. Testimonial Card + Read More modal preview). */
    renderPreview?: (html: string) => React.ReactNode;
};

interface ToolbarButtonProps {
    label: string;
    onClick: () => void;
    pressed?: boolean;
    disabled?: boolean;
    isToggle?: boolean;
    children: React.ReactNode;
}

function ToolbarButton({
    label,
    onClick,
    pressed,
    disabled,
    isToggle = false,
    children,
}: ToolbarButtonProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isToggle ? Boolean(pressed) : undefined}
            aria-disabled={disabled ? "true" : undefined}
            onClick={() => {
                if (!disabled) onClick();
            }}
            className={cn(
                "inline-flex items-center justify-center min-w-8 min-h-8 p-1.5 rounded text-foreground/80 transition-colors",
                "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                "aria-[pressed=true]:bg-primary/15 aria-[pressed=true]:text-primary aria-[pressed=true]:ring-1 aria-[pressed=true]:ring-primary/40",
                disabled && "opacity-40 cursor-not-allowed hover:bg-transparent"
            )}
        >
            {children}
        </button>
    );
}

function ToolbarSeparator() {
    return (
        <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-5 bg-border mx-1 shrink-0"
        />
    );
}

function getActiveBlockStyle(editor: Editor): string {
    if (editor.isActive("heading", { level: 1 })) return "h1";
    if (editor.isActive("heading", { level: 2 })) return "h2";
    if (editor.isActive("heading", { level: 3 })) return "h3";
    return "p";
}

export function RichTextEditor({
    value,
    onChange,
    placeholder = "Start writing...",
    className,
    renderPreview,
}: RichTextEditorProps) {
    const [activeTab, setActiveTab] = React.useState<"write" | "preview">("write");
    const [isExpanded, setIsExpanded] = React.useState(false);
    const [linkOpen, setLinkOpen] = React.useState(false);
    const [linkUrl, setLinkUrl] = React.useState("");
    const [linkNewTab, setLinkNewTab] = React.useState(true);
    const [colorOpen, setColorOpen] = React.useState(false);
    const [highlightOpen, setHighlightOpen] = React.useState(false);
    // Force toolbar active state refresh on selection/transaction changes
    const [, forceRender] = React.useReducer((x: number) => x + 1, 0);
    const toolbarRef = React.useRef<HTMLDivElement>(null);
    const editorAreaId = React.useId();

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                bulletList: false,
                heading: { levels: [1, 2, 3] },
                link: {
                    openOnClick: false,
                    autolink: true,
                    HTMLAttributes: {
                        target: "_blank",
                        rel: "noopener noreferrer",
                    },
                },
            }),
            ChecklistAwareBulletList,
            TextStyle,
            Color,
            FontSize,
            Highlight.configure({ multicolor: true }),
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Placeholder.configure({ placeholder }),
        ],
        content: value || "",
        editorProps: {
            transformPastedHTML: (html) => sanitizeRichHtml(html),
            attributes: {
                id: editorAreaId,
                class: cn(
                    RICH_TEXT_BASE_CLASSES,
                    "tiptap-editor-surface outline-none min-h-[220px] px-4 py-3 text-sm sm:text-base"
                ),
            },
        },
        onUpdate: ({ editor: ed }) => {
            onChange(ed.getHTML());
            forceRender();
        },
        onSelectionUpdate: () => {
            forceRender();
        },
        onTransaction: () => {
            forceRender();
        },
    });

    // Keep editor in sync if parent replaces value (e.g. switching About page or resetting form)
    React.useEffect(() => {
        if (!editor) return;
        const incoming = value || "";
        if (incoming !== editor.getHTML()) {
            editor.commands.setContent(incoming, { emitUpdate: false });
        }
    }, [editor, value]);

    // Roving-tabindex keyboard navigation fallback when native focusgroup is unsupported
    React.useEffect(() => {
        const bar = toolbarRef.current;
        if (!bar || activeTab !== "write") return;
        if ("focusGroup" in HTMLElement.prototype) return;

        const getItems = () =>
            Array.from(
                bar.querySelectorAll<HTMLElement>("button, select")
            ).filter((el) => el.offsetParent !== null);

        const items = getItems();
        if (items.length === 0) return;

        items.forEach((el, idx) => {
            el.tabIndex = idx === 0 ? 0 : -1;
        });

        const handleFocusIn = (e: FocusEvent) => {
            const target = e.target as HTMLElement;
            const currentItems = getItems();
            if (currentItems.includes(target)) {
                currentItems.forEach((el) => {
                    el.tabIndex = el === target ? 0 : -1;
                });
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const currentItems = getItems();
            const currentIndex = currentItems.indexOf(document.activeElement as HTMLElement);
            if (currentIndex === -1) return;

            const rtl = getComputedStyle(bar).direction === "rtl";
            let nextIndex: number | null = null;
            if (e.key === "ArrowRight") {
                nextIndex = (currentIndex + (rtl ? -1 : 1) + currentItems.length) % currentItems.length;
            } else if (e.key === "ArrowLeft") {
                nextIndex = (currentIndex + (rtl ? 1 : -1) + currentItems.length) % currentItems.length;
            } else if (e.key === "Home") {
                nextIndex = 0;
            } else if (e.key === "End") {
                nextIndex = currentItems.length - 1;
            }

            if (nextIndex !== null) {
                e.preventDefault();
                currentItems[nextIndex]?.focus();
            }
        };

        bar.addEventListener("focusin", handleFocusIn);
        bar.addEventListener("keydown", handleKeyDown);
        return () => {
            bar.removeEventListener("focusin", handleFocusIn);
            bar.removeEventListener("keydown", handleKeyDown);
        };
    }, [activeTab, editor]);

    // Close expanded overlay on Escape
    React.useEffect(() => {
        if (!isExpanded) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                setIsExpanded(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isExpanded]);

    const openLinkPopover = () => {
        if (!editor) return;
        const attrs = editor.getAttributes("link");
        setLinkUrl(attrs.href || "");
        setLinkNewTab(attrs.target !== "_self");
        setLinkOpen(true);
    };

    const applyLink = () => {
        if (!editor) return;
        const trimmed = linkUrl.trim();
        if (!trimmed) {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            setLinkOpen(false);
            return;
        }
        const normalizedUrl =
            /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)
                ? trimmed
                : `https://${trimmed}`;

        editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({
                href: normalizedUrl,
                target: linkNewTab ? "_blank" : "_self",
                rel: linkNewTab ? "noopener noreferrer" : null,
            })
            .run();
        setLinkOpen(false);
    };

    const toggleChecklist = () => {
        if (!editor) return;
        const isChecklistActive = editor.isActive("bulletList", { class: "checklist" });
        if (isChecklistActive) {
            editor.chain().focus().toggleBulletList().run();
            return;
        }
        if (editor.isActive("bulletList")) {
            editor
                .chain()
                .focus()
                .updateAttributes("bulletList", { class: "checklist" })
                .run();
            return;
        }
        editor
            .chain()
            .focus()
            .toggleBulletList()
            .updateAttributes("bulletList", { class: "checklist" })
            .run();
    };

    const toggleStandardBulletList = () => {
        if (!editor) return;
        if (editor.isActive("bulletList", { class: "checklist" })) {
            editor
                .chain()
                .focus()
                .updateAttributes("bulletList", { class: null })
                .run();
            return;
        }
        editor.chain().focus().toggleBulletList().run();
    };

    const wordCount = React.useMemo(() => {
        if (!editor) return 0;
        const text = editor.getText().trim();
        return text ? text.split(/\s+/).length : 0;
    }, [editor, value]);

    const currentTextColor = (editor?.getAttributes("textStyle")?.color as string) || "";
    const currentFontSize = (editor?.getAttributes("textStyle")?.fontSize as string) || "";
    const currentBlockStyle = editor ? getActiveBlockStyle(editor) : "p";

    const handleBlockStyleChange = (style: string) => {
        if (!editor) return;
        const chain = editor.chain().focus();
        if (style === "p") {
            chain.setParagraph().run();
        } else {
            const level = Number(style.replace("h", "")) as 1 | 2 | 3;
            chain.setHeading({ level }).run();
        }
    };

    const handleFontSizeChange = (size: string) => {
        if (!editor) return;
        if (!size) {
            editor.chain().focus().unsetFontSize().run();
        } else {
            editor.chain().focus().setFontSize(size).run();
        }
    };

    return (
        <div
            className={cn(
                "border rounded-md bg-white flex flex-col overflow-hidden",
                isExpanded && "fixed inset-4 z-50 shadow-2xl border-primary/50",
                className
            )}
        >
            {/* Top Mode Tabs + Expand Control */}
            <div className="flex items-center justify-between border-b bg-muted/30 px-3 pt-1.5">
                <div
                    role="tablist"
                    aria-label="Editor mode"
                    className="flex items-center gap-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "write"}
                        onClick={() => setActiveTab("write")}
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium border-b-2 transition-colors",
                            activeTab === "write"
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Write
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "preview"}
                        onClick={() => setActiveTab("preview")}
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium border-b-2 transition-colors",
                            activeTab === "preview"
                                ? "border-primary text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Live Preview
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    title={isExpanded ? "Exit expanded view" : "Expand editor"}
                    aria-label={isExpanded ? "Exit expanded view" : "Expand editor"}
                    className="inline-flex items-center gap-1 px-2 py-1 mb-1 rounded text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                    {isExpanded ? (
                        <>
                            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Compact</span>
                        </>
                    ) : (
                        <>
                            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Expand</span>
                        </>
                    )}
                </button>
            </div>

            {activeTab === "write" && (
                <>
                    {/* Formatting Toolbar */}
                    <div
                        ref={toolbarRef}
                        role="toolbar"
                        aria-label="Text formatting"
                        aria-controls={editorAreaId}
                        {...({ focusgroup: "toolbar wrap" } as Record<string, string>)}
                        className="flex flex-wrap items-center gap-0.5 px-2.5 py-1.5 border-b bg-muted/40"
                    >
                        {/* Undo / Redo */}
                        <div role="group" aria-label="History" className="flex items-center gap-0.5">
                            <ToolbarButton
                                label="Undo (Ctrl+Z)"
                                onClick={() => editor?.chain().focus().undo().run()}
                                disabled={!editor?.can().undo()}
                            >
                                <Undo2 className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Redo (Ctrl+Y)"
                                onClick={() => editor?.chain().focus().redo().run()}
                                disabled={!editor?.can().redo()}
                            >
                                <Redo2 className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                        </div>

                        <ToolbarSeparator />

                        {/* Headings & Font Size */}
                        <div role="group" aria-label="Text style and size" className="flex items-center gap-1.5">
                            <select
                                aria-label="Text style"
                                value={currentBlockStyle}
                                onChange={(e) => handleBlockStyleChange(e.target.value)}
                                className="h-8 rounded border bg-background px-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <option value="p">Normal text</option>
                                <option value="h1">Heading 1</option>
                                <option value="h2">Heading 2</option>
                                <option value="h3">Heading 3</option>
                            </select>
                            <select
                                aria-label="Font size"
                                value={currentFontSize}
                                onChange={(e) => handleFontSizeChange(e.target.value)}
                                className="h-8 rounded border bg-background px-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <option value="">Auto size</option>
                                {FONT_SIZES.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <ToolbarSeparator />

                        {/* Inline Formatting */}
                        <div role="group" aria-label="Font formatting" className="flex items-center gap-0.5">
                            <ToolbarButton
                                label="Bold (Ctrl+B)"
                                isToggle
                                pressed={editor?.isActive("bold")}
                                onClick={() => editor?.chain().focus().toggleBold().run()}
                            >
                                <Bold className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Italic (Ctrl+I)"
                                isToggle
                                pressed={editor?.isActive("italic")}
                                onClick={() => editor?.chain().focus().toggleItalic().run()}
                            >
                                <Italic className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Underline (Ctrl+U)"
                                isToggle
                                pressed={editor?.isActive("underline")}
                                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                            >
                                <UnderlineIcon className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Strikethrough"
                                isToggle
                                pressed={editor?.isActive("strike")}
                                onClick={() => editor?.chain().focus().toggleStrike().run()}
                            >
                                <Strikethrough className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                        </div>

                        <ToolbarSeparator />

                        {/* Text Color & Highlight */}
                        <div role="group" aria-label="Colors" className="flex items-center gap-0.5">
                            <Popover open={colorOpen} onOpenChange={setColorOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        title="Text color"
                                        aria-label="Text color"
                                        className="inline-flex flex-col items-center justify-center min-w-8 min-h-8 p-1 rounded text-foreground/80 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span
                                            className="mt-0.5 h-1 w-4 rounded-full border border-border/50"
                                            style={{ backgroundColor: currentTextColor || "#18181b" }}
                                        />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-56 p-3" align="start">
                                    <p className="text-xs font-medium mb-2">Text Color</p>
                                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                                        {TEXT_COLOR_PRESETS.map((preset) => (
                                            <button
                                                key={preset.label}
                                                type="button"
                                                title={preset.label}
                                                aria-label={preset.label}
                                                onClick={() => {
                                                    if (!preset.value) {
                                                        editor?.chain().focus().unsetColor().run();
                                                    } else {
                                                        editor?.chain().focus().setColor(preset.value).run();
                                                    }
                                                    setColorOpen(false);
                                                }}
                                                className={cn(
                                                    "h-6 w-6 rounded-full border border-border flex items-center justify-center text-[10px] font-bold transition-transform hover:scale-110",
                                                    currentTextColor.toLowerCase() === preset.value.toLowerCase() &&
                                                        "ring-2 ring-primary ring-offset-1"
                                                )}
                                                style={{
                                                    backgroundColor: preset.value || "#ffffff",
                                                    color: preset.value ? "#ffffff" : "#18181b",
                                                }}
                                            >
                                                {!preset.value && "A"}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex items-center justify-between gap-2 pt-2 border-t">
                                        <Label htmlFor="custom-text-color" className="text-xs text-muted-foreground">
                                            Custom:
                                        </Label>
                                        <input
                                            id="custom-text-color"
                                            type="color"
                                            value={currentTextColor || "#18181b"}
                                            onChange={(e) => {
                                                editor?.chain().focus().setColor(e.target.value).run();
                                            }}
                                            className="h-7 w-10 cursor-pointer rounded border p-0.5 bg-background"
                                        />
                                    </div>
                                </PopoverContent>
                            </Popover>

                            <Popover open={highlightOpen} onOpenChange={setHighlightOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        title="Highlight color"
                                        aria-label="Highlight color"
                                        aria-pressed={editor?.isActive("highlight")}
                                        className="inline-flex items-center justify-center min-w-8 min-h-8 p-1.5 rounded text-foreground/80 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[pressed=true]:bg-primary/15 aria-[pressed=true]:text-primary"
                                    >
                                        <Highlighter className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-48 p-3" align="start">
                                    <p className="text-xs font-medium mb-2">Highlight</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {HIGHLIGHT_PRESETS.map((preset) => (
                                            <button
                                                key={preset.label}
                                                type="button"
                                                title={preset.label}
                                                aria-label={`Highlight ${preset.label}`}
                                                onClick={() => {
                                                    if (!preset.value) {
                                                        editor?.chain().focus().unsetHighlight().run();
                                                    } else {
                                                        editor
                                                            ?.chain()
                                                            .focus()
                                                            .setHighlight({ color: preset.value })
                                                            .run();
                                                    }
                                                    setHighlightOpen(false);
                                                }}
                                                className="h-6 w-6 rounded border border-border flex items-center justify-center text-[10px] hover:scale-110 transition-transform"
                                                style={{ backgroundColor: preset.value || "#ffffff" }}
                                            >
                                                {!preset.value && "×"}
                                            </button>
                                        ))}
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <ToolbarSeparator />

                        {/* Text Alignment */}
                        <div role="group" aria-label="Alignment" className="flex items-center gap-0.5">
                            <ToolbarButton
                                label="Align left"
                                isToggle
                                pressed={editor?.isActive({ textAlign: "left" })}
                                onClick={() => editor?.chain().focus().setTextAlign("left").run()}
                            >
                                <AlignLeft className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Align center"
                                isToggle
                                pressed={editor?.isActive({ textAlign: "center" })}
                                onClick={() => editor?.chain().focus().setTextAlign("center").run()}
                            >
                                <AlignCenter className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Align right"
                                isToggle
                                pressed={editor?.isActive({ textAlign: "right" })}
                                onClick={() => editor?.chain().focus().setTextAlign("right").run()}
                            >
                                <AlignRight className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Justify"
                                isToggle
                                pressed={editor?.isActive({ textAlign: "justify" })}
                                onClick={() => editor?.chain().focus().setTextAlign("justify").run()}
                            >
                                <AlignJustify className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                        </div>

                        <ToolbarSeparator />

                        {/* Lists & Blocks */}
                        <div role="group" aria-label="Lists and blocks" className="flex items-center gap-0.5">
                            <ToolbarButton
                                label="Checklist (✔)"
                                isToggle
                                pressed={editor?.isActive("bulletList", { class: "checklist" })}
                                onClick={toggleChecklist}
                            >
                                <CheckSquare className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Bullet list"
                                isToggle
                                pressed={
                                    editor?.isActive("bulletList") &&
                                    !editor?.isActive("bulletList", { class: "checklist" })
                                }
                                onClick={toggleStandardBulletList}
                            >
                                <List className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Numbered list"
                                isToggle
                                pressed={editor?.isActive("orderedList")}
                                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                            >
                                <ListOrdered className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Quote"
                                isToggle
                                pressed={editor?.isActive("blockquote")}
                                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                            >
                                <Quote className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                            <ToolbarButton
                                label="Divider line"
                                onClick={() => editor?.chain().focus().setHorizontalRule().run()}
                            >
                                <Minus className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                        </div>

                        <ToolbarSeparator />

                        {/* Link & Clear Formatting */}
                        <div role="group" aria-label="Links and cleanup" className="flex items-center gap-0.5">
                            <Popover open={linkOpen} onOpenChange={setLinkOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        title="Insert or edit link"
                                        aria-label="Insert or edit link"
                                        aria-pressed={editor?.isActive("link")}
                                        onClick={openLinkPopover}
                                        className="inline-flex items-center justify-center min-w-8 min-h-8 p-1.5 rounded text-foreground/80 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[pressed=true]:bg-primary/15 aria-[pressed=true]:text-primary"
                                    >
                                        <LinkIcon className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-72 p-3 space-y-2.5" align="end">
                                    <div className="space-y-1">
                                        <Label htmlFor="editor-link-url" className="text-xs font-medium">
                                            Link URL
                                        </Label>
                                        <Input
                                            id="editor-link-url"
                                            type="url"
                                            placeholder="https://... or /courses/..."
                                            value={linkUrl}
                                            onChange={(e) => setLinkUrl(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    applyLink();
                                                }
                                            }}
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={linkNewTab}
                                            onChange={(e) => setLinkNewTab(e.target.checked)}
                                            className="rounded accent-primary"
                                        />
                                        Open in new tab
                                    </label>
                                    <div className="flex items-center justify-between gap-2 pt-1">
                                        {editor?.isActive("link") ? (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    editor.chain().focus().unsetLink().run();
                                                    setLinkOpen(false);
                                                }}
                                                className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                                            >
                                                <Unlink className="h-3.5 w-3.5 mr-1" />
                                                Remove
                                            </Button>
                                        ) : (
                                            <span />
                                        )}
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={applyLink}
                                            className="h-7 px-3 text-xs"
                                        >
                                            Apply
                                        </Button>
                                    </div>
                                </PopoverContent>
                            </Popover>

                            <ToolbarButton
                                label="Clear formatting"
                                onClick={() =>
                                    editor?.chain().focus().clearNodes().unsetAllMarks().run()
                                }
                            >
                                <Eraser className="h-4 w-4" aria-hidden="true" />
                            </ToolbarButton>
                        </div>
                    </div>

                    {/* Editor Surface */}
                    <div
                        className={cn(
                            "overflow-y-auto cursor-text",
                            isExpanded ? "flex-1" : "max-h-[420px]"
                        )}
                        onClick={() => editor?.chain().focus().run()}
                    >
                        <EditorContent editor={editor} />
                    </div>
                </>
            )}

            {activeTab === "preview" && (
                <div
                    role="tabpanel"
                    className={cn(
                        "p-4 overflow-y-auto bg-background",
                        isExpanded ? "flex-1" : "min-h-[220px] max-h-[420px]"
                    )}
                >
                    {renderPreview ? (
                        renderPreview(value || "")
                    ) : value?.trim() ? (
                        <RichTextContent html={value} />
                    ) : (
                        <p className="text-sm text-muted-foreground italic">
                            Nothing to preview yet.
                        </p>
                    )}
                </div>
            )}

            {/* Footer hint bar */}
            <div className="flex items-center justify-between border-t bg-muted/20 px-3 py-1.5 text-[11px] text-muted-foreground">
                <span>
                    Tip: <kbd className="px-1 py-0.5 rounded bg-muted border text-[10px]">Enter</kbd> new paragraph •{" "}
                    <kbd className="px-1 py-0.5 rounded bg-muted border text-[10px]">Shift+Enter</kbd> single line break
                </span>
                <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>
            </div>
        </div>
    );
}
