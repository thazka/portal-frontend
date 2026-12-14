import type { Block } from "@/types/api.types";

interface ArticleBodyProps {
  blocks: Block[];
  className?: string;
  headingClassName?: string;
  paragraphClassName?: string;
}

/** Renders the article blocks. The same blocks are styled differently by each theme. */
export function ArticleBody({ blocks, className, headingClassName, paragraphClassName }: ArticleBodyProps) {
  return (
    <div className={className}>
      {blocks.map((block, index) =>
        block.type === "heading" ? (
          <h2 key={index} className={headingClassName}>
            {block.text}
          </h2>
        ) : (
          <p key={index} className={paragraphClassName}>
            {block.text}
          </p>
        ),
      )}
    </div>
  );
}
