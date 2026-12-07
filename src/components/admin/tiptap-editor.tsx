"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import UnderlineExtension from "@tiptap/extension-underline";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  allowImages?: boolean;
  minHeightClass?: string;
}

export function TiptapEditor({
  value,
  onChange,
  placeholder = "Write compelling content...",
  allowImages = false,
  minHeightClass = "min-h-[200px]",
}: TiptapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      UnderlineExtension,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "my-4 rounded-md border border-white/10 max-w-full",
        },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML());
    },
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-invert prose-sm max-w-none px-4 py-3 text-alabaster focus:outline-none [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-medium [&_h3]:font-display [&_h3]:text-base [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-champagne/60 [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-champagne [&_a]:underline",
          minHeightClass,
        ),
      },
    },
  });

  if (!editor) {
    return (
      <div
        className={cn(
          "rounded-md border border-white/12 bg-[#0C0C0F] p-4 text-xs text-stone-muted",
          minHeightClass,
        )}
      >
        Loading editor...
      </div>
    );
  }

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter URL (https:// or mailto:)", previousUrl ?? "https://");
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(trimmed)) {
      toast.error("URL must start with https://, http://, mailto:, or /.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  };

  const handleInlineImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "portfolio-media");
      formData.append("folder", "projects");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { url: string };
        error?: string;
      };

      if (!res.ok || !json.ok || !json.data) {
        toast.error(json.error ?? "Failed to upload inline image.");
        return;
      }

      editor.chain().focus().setImage({ src: json.data.url, alt: file.name }).run();
      toast.success("Image inserted into editor.");
    } catch {
      toast.error("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const ToolBtn = ({
    active,
    onClick,
    title,
    disabled,
    children,
  }: {
    active?: boolean;
    onClick: () => void;
    title: string;
    disabled?: boolean;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-stone-muted transition-colors hover:bg-white/10 hover:text-alabaster disabled:opacity-40",
        active && "bg-champagne/20 text-champagne",
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-md border border-white/12 bg-[#0C0C0F] focus-within:border-champagne/60 focus-within:ring-1 focus-within:ring-champagne">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-white/10 bg-[#111114] px-2 py-1.5">
        <ToolBtn
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline className="h-3.5 w-3.5" />
        </ToolBtn>
        <span className="mx-1 h-4 w-px bg-white/10" />
        <ToolBtn
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-3.5 w-3.5" />
        </ToolBtn>
        <span className="mx-1 h-4 w-px bg-white/10" />
        <ToolBtn
          title="Bullet List"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Numbered List"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          title="Code Block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn title="Insert Link" active={editor.isActive("link")} onClick={handleSetLink}>
          <Link2 className="h-3.5 w-3.5" />
        </ToolBtn>

        {allowImages && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleInlineImageUpload(file);
                e.target.value = "";
              }}
            />
            <ToolBtn
              title="Upload Image"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
            </ToolBtn>
          </>
        )}

        <div className="ml-auto flex items-center gap-0.5">
          <ToolBtn
            title="Undo"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </ToolBtn>
          <ToolBtn
            title="Redo"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </ToolBtn>
        </div>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}

