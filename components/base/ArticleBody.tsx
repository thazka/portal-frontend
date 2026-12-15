import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { safeHref, toDoc, youtubeId } from "@/lib/doc";
import type { ArticleBodyData, DocMark, DocNode } from "@/types/api.types";

/**
 * Renders the article document (Tiptap/ProseMirror JSON) as React elements. No HTML string is ever injected:
 * unknown node types render nothing, so a document can only produce what is handled here.
 * Typography comes from `.article-body` in globals.css, themed per brand through CSS variables.
 */
export function ArticleBody({ body, className = "" }: { body: ArticleBodyData; className?: string }) {
  const doc = toDoc(body);
  return <div className={`article-body ${className}`}>{renderChildren(doc.content, "r")}</div>;
}

const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === "string" && v ? v : undefined);

function renderChildren(nodes: DocNode[] | undefined, path: string): ReactNode {
  return nodes?.map((n, i) => <Fragment key={`${path}.${i}`}>{renderNode(n, `${path}.${i}`)}</Fragment>);
}

function align(n: DocNode): { textAlign?: "left" | "center" | "right" | "justify" } | undefined {
  const a = n.attrs?.textAlign;
  return a === "center" || a === "right" || a === "justify" ? { textAlign: a } : undefined;
}

function renderNode(n: DocNode, path: string): ReactNode {
  switch (n.type) {
    case "text":
      return applyMarks(n.text ?? "", n.marks);
    case "paragraph":
      return n.content?.length ? <p style={align(n)}>{renderChildren(n.content, path)}</p> : null;
    case "heading": {
      const level = num(n.attrs?.level);
      const Tag = level === 3 ? "h3" : level === 4 ? "h4" : "h2";
      return <Tag style={align(n)}>{renderChildren(n.content, path)}</Tag>;
    }
    case "bulletList":
      return <ul>{renderChildren(n.content, path)}</ul>;
    case "orderedList": {
      const start = num(n.attrs?.start);
      return <ol start={start && start !== 1 ? start : undefined}>{renderChildren(n.content, path)}</ol>;
    }
    case "listItem":
      return <li>{renderChildren(n.content, path)}</li>;
    case "taskList":
      return <ul className="task-list">{renderChildren(n.content, path)}</ul>;
    case "taskItem":
      return (
        <li>
          <input type="checkbox" checked={n.attrs?.checked === true} disabled readOnly aria-label={n.attrs?.checked === true ? "Selesai" : "Belum selesai"} />
          <div>{renderChildren(n.content, path)}</div>
        </li>
      );
    case "blockquote":
      return <blockquote>{renderChildren(n.content, path)}</blockquote>;
    case "codeBlock":
      return (
        <pre>
          <code>{n.content?.map((c) => c.text ?? "").join("")}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "image":
      return renderImage(n);
    case "youtube": {
      const id = youtubeId(n.attrs?.src);
      if (!id) return null;
      const start = num(n.attrs?.start);
      return (
        <div className="article-video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ""}`}
            title="Video YouTube"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      );
    }
    case "table":
      return (
        <div className="article-table" tabIndex={0} role="region" aria-label="Tabel (dapat digulir)">
          <table>
            <tbody>{renderChildren(n.content, path)}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return <tr>{renderChildren(n.content, path)}</tr>;
    case "tableHeader":
    case "tableCell": {
      const Cell = n.type === "tableHeader" ? "th" : "td";
      return (
        <Cell colSpan={num(n.attrs?.colspan)} rowSpan={num(n.attrs?.rowspan)} scope={n.type === "tableHeader" ? "col" : undefined}>
          {renderChildren(n.content, path)}
        </Cell>
      );
    }
    default:
      return null;
  }
}

function renderImage(n: DocNode): ReactNode {
  const src = str(n.attrs?.src);
  if (!src) return null;
  const alt = str(n.attrs?.alt) ?? "";
  const title = str(n.attrs?.title);
  const width = num(n.attrs?.width);
  const height = num(n.attrs?.height);
  const own = src.startsWith("/media/");
  const img =
    own && width && height ? (
      <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 1024px) 760px, 100vw" />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- external image of unknown size and host
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
    );
  return (
    <figure>
      {img}
      {title && <figcaption>{title}</figcaption>}
    </figure>
  );
}

function applyMarks(text: string, marks: DocMark[] | undefined): ReactNode {
  let el: ReactNode = text;
  let href: string | null = null;
  let newTab = false;
  for (const m of marks ?? []) {
    switch (m.type) {
      case "bold": el = <strong>{el}</strong>; break;
      case "italic": el = <em>{el}</em>; break;
      case "underline": el = <u>{el}</u>; break;
      case "strike": el = <s>{el}</s>; break;
      case "code": el = <code>{el}</code>; break;
      case "highlight": el = <mark>{el}</mark>; break;
      case "subscript": el = <sub>{el}</sub>; break;
      case "superscript": el = <sup>{el}</sup>; break;
      case "link":
        href = safeHref(m.attrs?.href);
        newTab = m.attrs?.target === "_blank";
        break;
    }
  }
  if (href) {
    const external = /^https?:\/\//i.test(href);
    el = (
      <a href={href} target={newTab ? "_blank" : undefined} rel={external || newTab ? "noopener noreferrer" : undefined}>
        {el}
      </a>
    );
  }
  return el;
}
