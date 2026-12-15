import Image from "next/image";
import { Cover, type ArtStyle } from "@/components/base/Cover";

/**
 * Cover image of an article page. A photo keeps its own shape (height follows the width, at most 70% of the
 * screen height). Without a photo, the theme's 16:9 illustration is shown instead.
 */
export function ArticleCover({
  src,
  seed,
  art,
  alt,
  sizes,
  radius,
}: {
  src?: string;
  seed: string;
  art: ArtStyle;
  alt: string;
  sizes: string;
  radius: string;
}) {
  if (!src) {
    return (
      <div className={`relative mt-6 aspect-video overflow-hidden ${radius}`}>
        <Cover seed={seed} art={art} alt={alt} sizes={sizes} priority />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={0}
      height={0}
      sizes={sizes}
      priority
      unoptimized={!src.startsWith("/")}
      className={`mx-auto mt-6 h-auto max-h-[70vh] w-auto max-w-full ${radius}`}
    />
  );
}
