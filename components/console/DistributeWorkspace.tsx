"use client";

import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { publishAction, regenerateAction, similarityAction, type PublishState } from "@/app/console/actions";
import { positionFlags } from "@/lib/position";
import { readLines } from "@/lib/console/ndjson";
import type { RewriteEvent, RewritePayload, RewriteProblem } from "@/lib/console/rewrite";
import type { ArticleBodyData } from "@/types/api.types";
import { ComposeStep } from "./distribute/ComposeStep";
import { PublishStep } from "./distribute/PublishStep";
import type { Schedule } from "./distribute/SchedulePanel";
import { ReviewStep, type Failure } from "./distribute/ReviewStep";
import { Stepper } from "@/components/ui/Stepper";
import { MAX_BRANDS, toDraft, type DistributeBrand, type Draft, type InitialStory, type PositionMode, type Saved, type Step } from "./distribute/model";

const STEPS: { id: Step; label: string }[] = [
  { id: "compose", label: "Tulis" },
  { id: "review", label: "Periksa" },
  { id: "publish", label: "Terbit" },
];

/** Write once, review each brand's version, then save. "Write another" starts from a clean slate. */
export function DistributeWorkspace({ brands, initial }: { brands: DistributeBrand[]; initial?: InitialStory }) {
  const [run, setRun] = useState(0);
  return <Flow key={run} brands={brands} initial={run === 0 ? initial : undefined} onRestart={() => setRun((n) => n + 1)} />;
}

function Flow({ brands, initial, onRestart }: { brands: DistributeBrand[]; initial?: InitialStory; onRestart: () => void }) {
  const [publish, sendPublish, publishing] = useActionState<PublishState, FormData>(publishAction, {});

  const [step, setStep] = useState<Step>("compose");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [chosen, setChosen] = useState<string[]>([]);
  // One cover for every site; saving copies it into each brand's library. Empty means "first image of the story".
  const [cover, setCover] = useState("");
  // Set only when the cover is the source story's own picture.
  const [coverCredit, setCoverCredit] = useState("");
  const origin = { source: initial?.source, coverCredit };
  const [positionMode, setPositionMode] = useState<PositionMode>("ai");

  // The run in progress: what was sent, who is still being written, and why it could not start.
  const [source, setSource] = useState<RewritePayload | null>(null);
  const [starting, setStarting] = useState(false);
  const [writing, setWriting] = useState<string[]>([]);
  const [problem, setProblem] = useState<RewriteProblem | null>(null);
  const request = useRef<AbortController | null>(null);
  // Once the editor picks a version, arriving ones no longer move the selection.
  const picked = useRef(false);

  const [order, setOrder] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  // The text of each version as written. It only changes when one arrives or is written again, not on edits.
  const [bodies, setBodies] = useState<Record<string, Draft["body"]>>({});
  // Which versions read alike, by brand; "failed" when that could not be checked.
  const [similar, setSimilar] = useState<Record<string, string[]> | "failed">({});
  const [failures, setFailures] = useState<Failure[]>([]);
  const [saved, setSaved] = useState<Record<string, Saved>>({});
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState("");
  // Kept here so a retry after a partial failure shows the same times.
  const [schedule, setSchedule] = useState<Schedule>({ start: "", spacing: 0 });
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [regenError, setRegenError] = useState<Record<string, string>>({});

  const bySlug = useMemo(() => new Map(brands.map((b) => [b.slug, b])), [brands]);
  const nameOf = (slug: string) => bySlug.get(slug)?.name ?? slug;

  // Action results are applied during render, so the new step never flashes old content.
  const [seenResults, setSeenResults] = useState<PublishState["results"]>(undefined);
  if (publish.results && publish.results !== seenResults) {
    const results = publish.results;
    setSeenResults(results);
    setSaved((cur) => ({
      ...cur,
      ...Object.fromEntries(results.flatMap((r) => (r.ok && r.id ? [[r.brand, { id: r.id, status: r.status ?? "DRAFT", publishedAt: r.publishedAt }]] : []))),
    }));
    setSaveErrors(Object.fromEntries(results.filter((r) => !r.ok).map((r) => [r.brand, r.message ?? "Gagal menyimpan."])));
    setStep("publish");
  }

  // Every new or rewritten version is compared with all the others again, so no warning outlives its text.
  useEffect(() => {
    const variants = Object.entries(bodies).map(([brand, body]) => ({ brand, body }));
    if (variants.length < 2) return;
    let stale = false;
    similarityAction(variants)
      .then((result) => !stale && setSimilar(result ?? "failed"))
      .catch(() => !stale && setSimilar("failed"));
    return () => {
      stale = true;
    };
  }, [bodies]);

  const reviewed = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(drafts).map(([brand, d]) => {
          const extra = similar === "failed" ? ["Kemiripan antar portal gagal diperiksa. Bandingkan secara manual."] : (similar[brand] ?? []);
          return [brand, extra.length ? { ...d, warnings: [...d.warnings, ...extra] } : d];
        }),
      ),
    [drafts, similar],
  );

  // Warn before a reload or a closed tab throws away work that is not stored yet.
  const unsaved = title.trim() !== "" && (order.length === 0 || order.some((slug) => !saved[slug]));
  // Leaving the page stops the model calls.
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  // On a new step, go back to the top and give keyboard and screen reader users a place to continue from.
  const top = useRef<HTMLDivElement>(null);
  const shownStep = useRef<Step>(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    top.current?.focus();
  }, [step]);

  async function submitStory(data: FormData) {
    if (order.length > 0 && !confirm("Buat ulang? Hasil yang belum disimpan akan diganti.")) return;
    const field = (name: string) => String(data.get(name) ?? "").trim();
    let body: RewritePayload["body"];
    try {
      body = JSON.parse(field("body") || '{"type":"doc","content":[]}');
    } catch {
      setProblem({ error: "Isi artikel tidak valid. Muat ulang halaman lalu coba lagi." });
      return;
    }
    const payload: RewritePayload = {
      title: field("title"),
      body,
      brands: data.getAll("brand").map(String),
      note: field("note") || undefined,
    };

    const controller = new AbortController();
    request.current?.abort();
    request.current = controller;
    setProblem(null);
    setStarting(true);
    const waiting = new Set(payload.brands);
    try {
      const res = await fetch("/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (res.status === 401) {
        setProblem({ error: "Sesi berakhir. Buka tab baru untuk masuk lagi, lalu coba sekali lagi." });
        return;
      }
      if (!res.ok || !res.body) {
        setProblem(((await res.json().catch(() => null)) as RewriteProblem | null) ?? { error: "Gagal menghubungi layanan. Coba lagi sebentar." });
        return;
      }

      // Accepted: clear the last run and show the list, with every version still being written.
      picked.current = false;
      setSource(payload);
      setOrder(payload.brands);
      setWriting(payload.brands);
      setDrafts({});
      setBodies({});
      setSimilar({});
      setFailures([]);
      setSaved({});
      setSaveErrors({});
      setRegenError({});
      setSchedule({ start: "", spacing: 0 });
      setSelected(payload.brands[0]);
      setStep("review");
      setStarting(false);

      const arrived = (brand: string) => {
        waiting.delete(brand);
        setWriting([...waiting]);
      };
      let shown = false;
      await readLines<RewriteEvent>(res.body, (event) => {
        if (event.type === "variant") {
          const { variant, categories } = event;
          setDrafts((cur) => ({ ...cur, [variant.brand]: toDraft(variant, nameOf(variant.brand), categories, positionMode, origin) }));
          setBodies((cur) => ({ ...cur, [variant.brand]: variant.body }));
          arrived(variant.brand);
          // Open the first one that is ready, unless the editor already chose what to look at.
          if (!shown && !picked.current) setSelected(variant.brand);
          shown = true;
        } else if (event.type === "failure") {
          setFailures((cur) => [...cur, event.failure]);
          arrived(event.failure.brand);
        }
      });
    } catch {
      if (!controller.signal.aborted && waiting.size === payload.brands.length && order.length === 0) {
        setProblem({ error: "Gagal menghubungi layanan. Coba lagi sebentar." });
      }
    } finally {
      // Whatever did not arrive (cancelled, or the connection dropped) can be retried one by one.
      if (request.current === controller) {
        const message = controller.signal.aborted ? "Dibatalkan." : "Koneksi terputus sebelum versi ini selesai.";
        if (waiting.size > 0) setFailures((cur) => [...cur, ...[...waiting].map((brand) => ({ brand, message }))]);
        setWriting([]);
        setStarting(false);
      }
    }
  }

  async function regenerate(brand: string) {
    if (!source || regenerating) return;
    setRegenerating(brand);
    setRegenError((cur) => ({ ...cur, [brand]: "" }));
    try {
      const { brands: _all, ...story } = source;
      const res = await regenerateAction(story, brand);
      const variant = res.variant;
      if (!variant) {
        setRegenError((cur) => ({ ...cur, [brand]: res.error ?? "Gagal menulis ulang." }));
        return;
      }
      setDrafts((cur) => {
        const before = cur[brand];
        const next = toDraft(variant, nameOf(brand), before?.categories ?? res.categories ?? [], positionMode, origin);
        // What the editor already decided stays.
        return { ...cur, [brand]: before ? { ...next, categorySlug: before.categorySlug, authorName: before.authorName, position: before.position } : next };
      });
      setBodies((cur) => ({ ...cur, [brand]: variant.body }));
      setFailures((cur) => cur.filter((f) => f.brand !== brand));
    } catch {
      setRegenError((cur) => ({ ...cur, [brand]: "Gagal menghubungi layanan. Coba lagi sebentar." }));
    } finally {
      setRegenerating(null);
    }
  }

  function save(status: "DRAFT" | "PUBLISHED", times?: Record<string, string>) {
    // Versions already stored are left out, so trying again after a partial failure cannot duplicate them.
    const items = order
      .filter((brand) => drafts[brand] && !saved[brand])
      .map((brand) => {
        const d = drafts[brand];
        return { brand, title: d.title, excerpt: d.excerpt, keywords: d.keywords, sourceName: d.sourceName, sourceUrl: d.sourceUrl, coverCredit: d.coverCredit, body: d.body, categorySlug: d.categorySlug, authorName: d.authorName, coverImageUrl: cover, ...positionFlags(d.position), publishedAt: times?.[brand] };
      });
    if (items.length === 0 || publishing) return;
    const data = new FormData();
    data.set("items", JSON.stringify(items));
    data.set("status", status);
    startTransition(() => sendPublish(data));
  }

  return (
    <div className="space-y-5">
      <div ref={top} tabIndex={-1} className="scroll-mt-24 outline-none">
        <Stepper steps={STEPS} current={step} reachable={{ compose: true, review: order.length > 0, publish: Boolean(publish.results) }} onSelect={setStep} />
      </div>

      <ComposeStep
        hidden={step !== "compose"}
        brands={brands}
        initial={initial}
        chosen={chosen}
        onToggleBrand={(slug) => setChosen((cur) => (cur.includes(slug) ? cur.filter((s) => s !== slug) : cur.length < MAX_BRANDS ? [...cur, slug] : cur))}
        title={title}
        onTitle={setTitle}
        cover={cover}
        onCover={(url, credit = "") => {
          setCover(url);
          setCoverCredit(credit);
        }}
        positionMode={positionMode}
        onPositionMode={setPositionMode}
        problem={problem}
        pending={starting || writing.length > 0}
        busy={publishing || regenerating !== null}
        onSubmit={submitStory}
      />

      {step === "review" && (
        <ReviewStep
          brands={bySlug}
          order={order}
          drafts={reviewed}
          failures={failures}
          saved={saved}
          writing={writing}
          onCancel={() => request.current?.abort()}
          selected={selected}
          onSelect={(brand) => {
            picked.current = true;
            setSelected(brand);
          }}
          onPatch={(brand, change) => setDrafts((cur) => ({ ...cur, [brand]: { ...cur[brand], ...change } }))}
          onCategoryForAll={(slug) => setDrafts((cur) => Object.fromEntries(Object.entries(cur).map(([k, d]) => [k, saved[k] ? d : { ...d, categorySlug: slug }])))}
          onRewrite={regenerate}
          rewriting={regenerating}
          rewriteError={regenError}
          original={source ? { title: source.title, body: source.body as unknown as ArticleBodyData } : null}
          publishing={publishing}
          publishError={publish.error}
          onPublish={save}
          schedule={schedule}
          onSchedule={setSchedule}
        />
      )}

      {step === "publish" && (
        <PublishStep
          brands={bySlug}
          order={order}
          drafts={drafts}
          saved={saved}
          errors={saveErrors}
          onFix={(brand) => {
            setSelected(brand);
            setStep("review");
          }}
          onRestart={onRestart}
        />
      )}
    </div>
  );
}
