import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { PageHero, Prose, type Block } from "../components";
import { formatDate, posts, type Post } from "../posts";

/** Flat artwork for each story, drawn in brand colours. */
function PostCover({ post }: { post: Post }) {
  const base = "flex aspect-video w-full items-end justify-center overflow-hidden rounded-sm";
  if (post.slug === "the-tuzo-trophy")
    return (
      <div className={`${base} bg-cream pt-5`}>
        <img src="/images/trophy.webp" alt="" loading="lazy" className="h-full w-auto" />
      </div>
    );
  const isFaq = post.slug === "frequently-asked-questions";
  return (
    <div
      aria-hidden="true"
      className={`${base} flex-col items-start! justify-end p-4 font-display sm:p-7 font-extrabold leading-none tracking-tight ${isFaq ? "bg-gold text-ink" : "bg-ink text-gold"}`}
    >
      <span className="text-3xl">{isFaq ? "FAQ" : "264"}</span>
      <span className={`mt-3 text-lg ${isFaq ? "" : "text-white"}`}>
        {isFaq ? "Everything about Tuzo" : "nominees announced"}
      </span>
    </div>
  );
}

const summaryOf = (post: Post) =>
  post.blocks.find((block) => block.type === "p" && (block.text?.length ?? 0) > 60)?.text;

function ReadMore() {
  return (
    <span className="mt-auto flex items-center gap-2 pt-4 font-semibold">
      Read the story
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
      />
    </span>
  );
}

/** The latest story large, with the others beside it. */
export function NewsGrid() {
  const [lead, ...rest] = posts;
  if (!lead) return null;
  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
      <Link
        to="/post/$slug"
        params={{ slug: lead.slug }}
        className="group flex flex-col overflow-hidden rounded-xl bg-ink text-white"
      >
        <span className="flex min-h-44 flex-1 items-end justify-between gap-4 bg-gold px-5 pt-5 text-ink sm:min-h-60 sm:px-8 sm:pt-8">
          <span className="self-center pb-5 font-display font-extrabold tracking-tight">
            <span className="block text-5xl leading-none sm:text-7xl">264</span>
            <span className="mt-2 block text-lg sm:text-xl">nominees announced</span>
          </span>
          <img
            src="/images/trophy.webp"
            alt=""
            loading="lazy"
            className="h-40 w-auto shrink-0 transition-transform duration-500 group-hover:scale-105 sm:h-56 motion-reduce:transition-none"
          />
        </span>
        <span className="flex flex-col p-5 sm:p-8">
          <span className="text-sm text-gold">{formatDate(lead.date)}</span>
          <span
            role="heading"
            aria-level={3}
            className="mt-2 font-display text-xl leading-snug font-bold sm:text-2xl"
          >
            {lead.title}
          </span>
          <span className="mt-3 line-clamp-3 leading-relaxed text-white/80">{summaryOf(lead)}</span>
          <ReadMore />
        </span>
      </Link>
      <div className="grid gap-5 lg:gap-6">
        {rest.map((post) => (
          <Link
            key={post.slug}
            to="/post/$slug"
            params={{ slug: post.slug }}
            className="group grid grid-cols-[6.5rem_1fr] overflow-hidden rounded-xl border border-border bg-white transition-colors hover:border-gold sm:grid-cols-[11rem_1fr]"
          >
            {post.slug === "frequently-asked-questions" ? (
              <span
                aria-hidden="true"
                className="flex items-center justify-center bg-ink font-display text-3xl font-extrabold text-gold sm:text-4xl"
              >
                FAQ
              </span>
            ) : (
              <span className="flex items-center justify-center bg-cream p-4">
                <img
                  src="/images/trophy.webp"
                  alt=""
                  loading="lazy"
                  className="max-h-40 w-auto max-w-full object-contain"
                />
              </span>
            )}
            <span className="flex flex-col p-4 sm:p-6">
              <span className="text-sm text-muted-foreground">{formatDate(post.date)}</span>
              <span
                role="heading"
                aria-level={3}
                className="mt-1.5 font-display text-lg leading-snug font-bold"
              >
                {post.title}
              </span>
              <span className="mt-2 line-clamp-2 leading-relaxed lg:line-clamp-3 text-muted-foreground">
                {summaryOf(post)}
              </span>
              <ReadMore />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MediaPage() {
  return (
    <>
      <PageHero title="What people are saying.">
        Announcements, founder stories and coverage from across the programme, in one place.
      </PageHero>
      <section className="shell pt-4 pb-12 sm:pt-8 sm:pb-16">
        <NewsGrid />
      </section>
    </>
  );
}

function FaqList({ blocks }: { blocks: Block[] }) {
  const groups: {
    title: string;
    questions: { title: string; blocks: Block[] }[];
    intro: Block[];
  }[] = [];
  for (const block of blocks) {
    const group = groups.at(-1);
    if (block.type === "h1" || block.type === "h2")
      groups.push({ title: block.text ?? "", questions: [], intro: [] });
    else if (block.type === "h3") group?.questions.push({ title: block.text ?? "", blocks: [] });
    else (group?.questions.at(-1)?.blocks ?? group?.intro)?.push(block);
  }
  return (
    <div className="max-w-[52rem] space-y-12">
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="text-xl">
            {group.title
              .toLowerCase()
              .replace(/^./, (letter) => letter.toUpperCase())
              .replace(/\btuzo\b/gi, "Tuzo")}
          </h2>
          <Prose blocks={group.intro} />
          <div className="mt-4 border-t border-border">
            {group.questions.map((question) => (
              <details key={question.title} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
                  {question.title}
                  <span
                    aria-hidden="true"
                    className="text-xl leading-none text-gold-deep group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-6">
                  <Prose blocks={question.blocks} />
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function PostPage({ post }: { post: Post }) {
  const isFaq = post.slug === "frequently-asked-questions";
  return (
    <>
      <PageHero title={post.title}>{formatDate(post.date)}</PageHero>
      <article className="shell py-14 sm:py-20">
        <Link
          to="/media"
          className="mb-10 inline-flex items-center gap-2 font-semibold hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> All news
        </Link>
        {isFaq ? (
          <FaqList blocks={post.blocks} />
        ) : (
          <>
            <div className="mb-12 max-w-[46rem]">
              <PostCover post={post} />
            </div>
            <Prose blocks={post.blocks} />
          </>
        )}
      </article>
    </>
  );
}
