import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by the backend when content changes, e.g.
//   POST /api/revalidate   x-revalidate-secret: <REVALIDATE_SECRET>
//   {"tags": ["b:warta-nusa:list", "b:warta-nusa:a:some-article-slug"]}
// Tag names are defined in lib/api.ts. Only brand tags ("b:...") are accepted.

const MAX_TAGS = 50;

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !safeEqual(given, secret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags)
    ? body.tags
        .filter((t): t is string => typeof t === "string" && t.startsWith("b:") && t.length <= 256)
        .slice(0, MAX_TAGS)
    : [];

  if (tags.length === 0) {
    return Response.json({ error: "tags must be a non-empty array of brand tags" }, { status: 400 });
  }

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
  return Response.json({ revalidated: tags });
}
