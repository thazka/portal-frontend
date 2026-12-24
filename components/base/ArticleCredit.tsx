import { safeHref } from "@/lib/doc";
import type { Article } from "@/types/api.types";

/** Where the story and its picture come from. Shows nothing when neither is filled in. */
export function ArticleCredit({ article }: { article: Article }) {
  const { sourceName, coverCredit } = article;
  if (!sourceName && !coverCredit) return null;
  const href = safeHref(article.sourceUrl);
  return (
    <p className="mt-8 border-t border-neutral-200 pt-3 text-sm text-neutral-500">
      {sourceName && (
        <span className="mr-4">
          Sumber:{" "}
          {href ? (
            <a href={href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2 hover:text-neutral-800">{sourceName}</a>
          ) : (
            sourceName
          )}
        </span>
      )}
      {coverCredit && <span>Foto: {coverCredit}</span>}
    </p>
  );
}
