"use client";

import { useRef, useSyncExternalStore } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useTheme } from "next-themes";

interface TinyMceEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: number;
  disabled?: boolean;
  simple?: boolean;
}

export default function TinyMceEditor({
  value,
  onChange,
  placeholder = "Write your article content here...",
  height = 380,
  disabled = false,
  simple = false,
}: TinyMceEditorProps) {
  const { resolvedTheme } = useTheme();
  const editorRef = useRef<unknown>(null);
  const isDark = resolvedTheme === "dark";
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full flex flex-col items-center justify-center gap-2 border border-border rounded-xl bg-muted/20 text-muted-foreground"
      >
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium">Loading Editor...</span>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl overflow-hidden border border-border shadow-xs [&_.tox-tinymce]:!border-0 [&_.tox-tinymce]:[--edit-area-border-color:transparent] [&_.tox-edit-area]:!border-0 [&_.tox-edit-area]:!outline-none [&_.tox-edit-area__iframe]:!border-0 [&_.tox-edit-area__iframe]:!outline-none [&_.tox.tox-tinymce--focused]:!shadow-none [&_.tox.tox-tinymce--focused]:!border-0">
      <Editor
        key={resolvedTheme || "light"}
        licenseKey="gpl"
        tinymceScriptSrc="https://cdn.jsdelivr.net/npm/tinymce@7.3.0/tinymce.min.js"
        onInit={(_evt, editor) => {
          editorRef.current = editor;
        }}
        value={value}
        onEditorChange={(content) => onChange(content)}
        disabled={disabled}
        init={{
          height,
          menubar: false,
          branding: false,
          highlight_on_focus: false,
          plugins: simple
            ? ["autolink", "lists", "link"]
            : [
                "advlist",
                "autolink",
                "lists",
                "link",
                "image",
                "charmap",
                "preview",
                "anchor",
                "searchreplace",
                "visualblocks",
                "code",
                "fullscreen",
                "insertdatetime",
                "media",
                "table",
                "help",
                "wordcount",
              ],
          toolbar: simple
            ? "undo redo | bold italic underline | bullist numlist | link"
            : "undo redo | blocks | bold italic underline strikethrough | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image | removeformat | code fullscreen",
          placeholder,
          skin: isDark ? "oxide-dark" : "oxide",
          content_css: isDark ? "dark" : "default",
          content_style:
            "body { font-family: inherit; font-size: 14px; line-height: 1.6; }",
        }}
      />
    </div>
  );
}
