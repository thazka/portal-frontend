import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import Youtube from "@tiptap/extension-youtube";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Modal } from "@/components/admin/Modal";
import { toDoc } from "@/lib/doc";
import type { ArticleBodyData } from "@/types/api.types";

const btn = "inline-flex h-8 min-w-8 items-center justify-center rounded px-2 text-sm hover:bg-slate-200 disabled:opacity-35 disabled:hover:bg-transparent aria-pressed:bg-indigo-600 aria-pressed:text-white";
const field = "mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25";

function Tool({ label, onClick, pressed, disabled, children }: {
  label: string; onClick: () => void; pressed?: boolean; disabled?: boolean; children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} disabled={disabled} className={btn}>
      {children}
    </button>
  );
}

const Sep = () => <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-300" />;

/**
 * The article editor. Its content leaves the editor as a ProseMirror JSON document and is attached to the
 * form as field `body` at submit time (the `formdata` event), so React's form reset never loses it.
 */
export function RichEditor({ initial, invalid, describedBy, onChange }: {
  initial: ArticleBodyData | undefined;
  invalid?: boolean;
  describedBy?: string;
  onChange?: (body: ArticleBodyData) => void;
}) {
  const formRef = useRef<HTMLDivElement>(null);
  const [dialog, setDialog] = useState<null | "link" | "image" | "youtube" | "table">(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkNewTab, setLinkNewTab] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [tableSize, setTableSize] = useState({ rows: 3, cols: 3, header: true });

  const editor = useEditor({
    immediatelyRender: false, // the page is server rendered; the editor mounts on the client
    content: toDoc(initial),
    onUpdate: ({ editor: e }: { editor: { getJSON: () => object } }) => onChange?.(e.getJSON() as ArticleBodyData),
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["mailto", "tel"] },
      }),
      Highlight,
      Subscript,
      Superscript,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image.configure({ allowBase64: false }),
      Youtube.configure({ nocookie: true, controls: true, width: 640, height: 360 }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Mulai menulis artikel…" }),
    ],
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Isi artikel",
        ...(invalid ? { "aria-invalid": "true" } : {}),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
      },
    },
  });

  // Put the current document into the form data whenever the surrounding form is submitted.
  useEffect(() => {
    const form = formRef.current?.closest("form");
    if (!form || !editor) return;
    const attach = (e: FormDataEvent) => e.formData.set("body", JSON.stringify(editor.getJSON()));
    form.addEventListener("formdata", attach);
    return () => form.removeEventListener("formdata", attach);
  }, [editor]);

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold") ?? false,
      italic: e?.isActive("italic") ?? false,
      underline: e?.isActive("underline") ?? false,
      strike: e?.isActive("strike") ?? false,
      code: e?.isActive("code") ?? false,
      highlight: e?.isActive("highlight") ?? false,
      sub: e?.isActive("subscript") ?? false,
      sup: e?.isActive("superscript") ?? false,
      link: e?.isActive("link") ?? false,
      bullet: e?.isActive("bulletList") ?? false,
      ordered: e?.isActive("orderedList") ?? false,
      task: e?.isActive("taskList") ?? false,
      quote: e?.isActive("blockquote") ?? false,
      codeBlock: e?.isActive("codeBlock") ?? false,
      left: e?.isActive({ textAlign: "left" }) ?? false,
      center: e?.isActive({ textAlign: "center" }) ?? false,
      right: e?.isActive({ textAlign: "right" }) ?? false,
      justify: e?.isActive({ textAlign: "justify" }) ?? false,
      inTable: e?.isActive("table") ?? false,
      canUndo: e?.can().undo() ?? false,
      canRedo: e?.can().redo() ?? false,
      block: e?.isActive("heading", { level: 2 }) ? "2" : e?.isActive("heading", { level: 3 }) ? "3" : e?.isActive("heading", { level: 4 }) ? "4" : "p",
    }),
  });

  if (!editor || !s) {
    return (
      <div ref={formRef} className="rte rounded-lg border border-slate-300 bg-white" aria-busy="true">
        <p className="p-4 text-sm text-slate-500">Memuat editor…</p>
      </div>
    );
  }

  const run = () => editor.chain().focus();
  const openLink = () => {
    const attrs = editor.getAttributes("link");
    setLinkUrl((attrs.href as string) ?? "");
    setLinkNewTab(attrs.target === "_blank");
    setDialog("link");
  };
  const applyLink = () => {
    const href = linkUrl.trim();
    if (!href) run().extendMarkRange("link").unsetLink().run();
    else run().extendMarkRange("link").setLink({ href, target: linkNewTab ? "_blank" : null }).run();
    setDialog(null);
  };

  return (
    <div ref={formRef} className="rte rounded-lg border border-slate-300 bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/25">
      <div role="toolbar" aria-label="Format teks" className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-md border-b border-slate-200 bg-slate-50 p-1.5">
        <Tool label="Urungkan" onClick={() => run().undo().run()} disabled={!s.canUndo}>↶</Tool>
        <Tool label="Ulangi" onClick={() => run().redo().run()} disabled={!s.canRedo}>↷</Tool>
        <Sep />
        <label className="sr-only" htmlFor="rte-block">Jenis paragraf</label>
        <select id="rte-block" value={s.block} className="h-8 rounded border border-slate-300 bg-white px-1 text-sm"
          onChange={(e) => {
            const v = e.target.value;
            if (v === "p") run().setParagraph().run();
            else run().setHeading({ level: Number(v) as 2 | 3 | 4 }).run();
          }}>
          <option value="p">Paragraf</option>
          <option value="2">Subjudul 1</option>
          <option value="3">Subjudul 2</option>
          <option value="4">Subjudul 3</option>
        </select>
        <Sep />
        <Tool label="Tebal" pressed={s.bold} onClick={() => run().toggleBold().run()}><b>B</b></Tool>
        <Tool label="Miring" pressed={s.italic} onClick={() => run().toggleItalic().run()}><i>I</i></Tool>
        <Tool label="Garis bawah" pressed={s.underline} onClick={() => run().toggleUnderline().run()}><u>U</u></Tool>
        <Tool label="Coret" pressed={s.strike} onClick={() => run().toggleStrike().run()}><s>S</s></Tool>
        <Tool label="Kode" pressed={s.code} onClick={() => run().toggleCode().run()}>{"</>"}</Tool>
        <Tool label="Sorot" pressed={s.highlight} onClick={() => run().toggleHighlight().run()}><mark className="px-0.5">H</mark></Tool>
        <Tool label="Subskrip" pressed={s.sub} onClick={() => run().toggleSubscript().run()}>x<sub>2</sub></Tool>
        <Tool label="Superskrip" pressed={s.sup} onClick={() => run().toggleSuperscript().run()}>x<sup>2</sup></Tool>
        <Sep />
        <Tool label="Tautan" pressed={s.link} onClick={openLink}>🔗</Tool>
        <Tool label="Daftar poin" pressed={s.bullet} onClick={() => run().toggleBulletList().run()}>• ―</Tool>
        <Tool label="Daftar bernomor" pressed={s.ordered} onClick={() => run().toggleOrderedList().run()}>1.</Tool>
        <Tool label="Daftar centang" pressed={s.task} onClick={() => run().toggleTaskList().run()}>☑</Tool>
        <Tool label="Kutipan" pressed={s.quote} onClick={() => run().toggleBlockquote().run()}>“ ”</Tool>
        <Tool label="Blok kode" pressed={s.codeBlock} onClick={() => run().toggleCodeBlock().run()}>{"{ }"}</Tool>
        <Tool label="Garis pemisah" onClick={() => run().setHorizontalRule().run()}>―</Tool>
        <Sep />
        <Tool label="Rata kiri" pressed={s.left} onClick={() => run().setTextAlign("left").run()}>⇤</Tool>
        <Tool label="Rata tengah" pressed={s.center} onClick={() => run().setTextAlign("center").run()}>↔</Tool>
        <Tool label="Rata kanan" pressed={s.right} onClick={() => run().setTextAlign("right").run()}>⇥</Tool>
        <Tool label="Rata kiri-kanan" pressed={s.justify} onClick={() => run().setTextAlign("justify").run()}>≡</Tool>
        <Sep />
        <Tool label="Sisipkan gambar" onClick={() => setDialog("image")}>🖼</Tool>
        <Tool label="Sisipkan video YouTube" onClick={() => { setVideoUrl(""); setDialog("youtube"); }}>▶</Tool>
        <Tool label="Sisipkan tabel" onClick={() => setDialog("table")}>▦</Tool>
        <Sep />
        <Tool label="Hapus format" onClick={() => run().unsetAllMarks().clearNodes().run()}>⌫</Tool>
      </div>

      {s.inTable && (
        <div role="toolbar" aria-label="Ubah tabel" className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-indigo-50 p-1.5 text-sm">
          <span className="px-2 text-xs font-medium text-indigo-900">Tabel</span>
          <Tool label="Tambah baris di atas" onClick={() => run().addRowBefore().run()}>＋ Baris ↑</Tool>
          <Tool label="Tambah baris di bawah" onClick={() => run().addRowAfter().run()}>＋ Baris ↓</Tool>
          <Tool label="Hapus baris" onClick={() => run().deleteRow().run()}>− Baris</Tool>
          <Sep />
          <Tool label="Tambah kolom di kiri" onClick={() => run().addColumnBefore().run()}>＋ Kolom ←</Tool>
          <Tool label="Tambah kolom di kanan" onClick={() => run().addColumnAfter().run()}>＋ Kolom →</Tool>
          <Tool label="Hapus kolom" onClick={() => run().deleteColumn().run()}>− Kolom</Tool>
          <Sep />
          <Tool label="Jadikan baris judul / biasa" onClick={() => run().toggleHeaderRow().run()}>Baris judul</Tool>
          <Tool label="Gabung sel" onClick={() => run().mergeCells().run()}>Gabung</Tool>
          <Tool label="Pisah sel" onClick={() => run().splitCell().run()}>Pisah</Tool>
          <Sep />
          <Tool label="Hapus tabel" onClick={() => run().deleteTable().run()}>Hapus tabel</Tool>
        </div>
      )}

      <EditorContent editor={editor} />

      <Modal open={dialog === "link"} onClose={() => setDialog(null)} title="Tautan">
        <form onSubmit={(e) => { e.preventDefault(); applyLink(); }} className="space-y-3">
          <div>
            <label htmlFor="link-url" className="block text-sm font-medium">Alamat (URL)</label>
            <input id="link-url" type="text" inputMode="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://…" className={field} autoFocus />
            <p className="mt-1 text-xs text-slate-500">Kosongkan lalu simpan untuk menghapus tautan. Boleh https://, mailto:, tel:, atau alamat dalam situs seperti /kategori/nasional.</p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={linkNewTab} onChange={(e) => setLinkNewTab(e.target.checked)} /> Buka di tab baru
          </label>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">Simpan tautan</button>
        </form>
      </Modal>

      <Modal open={dialog === "youtube"} onClose={() => setDialog(null)} title="Video YouTube">
        <form onSubmit={(e) => { e.preventDefault(); if (videoUrl.trim() && run().setYoutubeVideo({ src: videoUrl.trim() }).run()) setDialog(null); }} className="space-y-3">
          <div>
            <label htmlFor="yt-url" className="block text-sm font-medium">Alamat video</label>
            <input id="yt-url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" className={field} autoFocus />
          </div>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">Sisipkan video</button>
        </form>
      </Modal>

      <Modal open={dialog === "table"} onClose={() => setDialog(null)} title="Sisipkan tabel">
        <form onSubmit={(e) => { e.preventDefault(); run().insertTable({ rows: tableSize.rows, cols: tableSize.cols, withHeaderRow: tableSize.header }).run(); setDialog(null); }} className="space-y-3">
          <div className="flex gap-4">
            <div>
              <label htmlFor="t-rows" className="block text-sm font-medium">Baris</label>
              <input id="t-rows" type="number" min={1} max={30} value={tableSize.rows} onChange={(e) => setTableSize((t) => ({ ...t, rows: clamp(+e.target.value, 1, 30) }))} className="mt-1 w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="t-cols" className="block text-sm font-medium">Kolom</label>
              <input id="t-cols" type="number" min={1} max={8} value={tableSize.cols} onChange={(e) => setTableSize((t) => ({ ...t, cols: clamp(+e.target.value, 1, 8) }))} className="mt-1 w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={tableSize.header} onChange={(e) => setTableSize((t) => ({ ...t, header: e.target.checked }))} /> Baris pertama sebagai judul kolom
          </label>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">Sisipkan tabel</button>
        </form>
      </Modal>

      <MediaPicker
        open={dialog === "image"}
        onClose={() => setDialog(null)}
        askAlt
        title="Sisipkan gambar"
        onPick={(img) => {
          run().setImage({ src: img.url, alt: img.alt, title: img.caption || undefined, width: img.width, height: img.height } as never).run();
          setDialog(null);
        }}
      />
    </div>
  );
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? Math.round(n) : min));
