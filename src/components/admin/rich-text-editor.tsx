"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { cn } from "@/lib/utils";

const ToolbarButton = ({
  active,
  label,
  onClick,
}: {
  active?: boolean;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors",
      active ? "border-label bg-label text-bg" : "border-separator bg-bg text-label-secondary hover:bg-bg-secondary hover:text-label",
    )}
  >
    {label}
  </button>
);

export const RichTextEditor = ({
  label,
  value,
  onChange,
  placeholder = "Write the trip plan / itinerary...",
  error,
}: {
  label: string;
  value: string;
  onChange: (html: string, json: unknown) => void;
  placeholder?: string;
  error?: string;
}) => {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, autolink: true, defaultProtocol: "https" }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: "min-h-[160px] px-3 py-2 text-[14px] leading-6 text-label outline-none [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_h2]:mt-3 [&_h2]:text-[16px] [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:text-[14px] [&_h3]:font-semibold",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML(), ed.getJSON());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    if (current !== next) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[13px] font-medium text-label">{label}</p>
      <div className={cn("overflow-hidden rounded-md border bg-bg", error ? "border-danger" : "border-separator")}>
        <div className="flex flex-wrap gap-1.5 border-b border-separator bg-bg-secondary p-2">
          <ToolbarButton label="Bold" active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()} />
          <ToolbarButton label="Italic" active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()} />
          <ToolbarButton label="Underline" active={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
          <ToolbarButton label="H2" active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
          <ToolbarButton label="H3" active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
          <ToolbarButton label="Bullet list" active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
          <ToolbarButton label="Numbered list" active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
          <ToolbarButton label="Undo" onClick={() => editor?.chain().focus().undo().run()} />
          <ToolbarButton label="Redo" onClick={() => editor?.chain().focus().redo().run()} />
        </div>
        <EditorContent editor={editor} />
      </div>
      {error ? <p className="text-[12px] text-danger">{error}</p> : <p className="text-[12px] text-label-tertiary">Use this for the day-wise plan, inclusions details, or full itinerary.</p>}
    </div>
  );
};
