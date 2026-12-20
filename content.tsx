import Image from "next/image";
import Link from "next/link";
import { cloudinarySrc } from "@/lib/cloudinary-url";
import type { EventData, Post, SiteSettings } from "@/lib/types";

export function formatDate(value: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function eventDate(event: EventData, dateTbaLabel: string, tentativeSuffix: string) {
  const formatted = event.dateStatus === "To be announced" ? dateTbaLabel : formatDate(event.date);
  return event.dateStatus === "Tentative" ? `${formatted}${tentativeSuffix}` : formatted;
}

export function locationLabel(event: EventData) {
  return [event.venue, event.city].filter(Boolean).join(", ");
}

export function PageIntro({ title, subtitle, label }: { title: string; subtitle: string; label?: string }) {
  return (
    <section className="page-intro">
      <div className="wrap">
        {label && <p className="eyebrow">{label}</p>}
        <h1>{title}</h1><p>{subtitle}</p>
      </div>
    </section>
  );
}

export function SmartImage({
  src, alt, className, priority = false, fill = false, quality = "auto",
}: { src: string; alt: string; className?: string; priority?: boolean; fill?: boolean; quality?: "auto" | "100" }) {
  if (!src) return null;
  if (fill) {
    return (
      <Image
        src={cloudinarySrc(src, quality)}
        alt={alt}
        className={className}
        priority={priority}
        fill
        sizes="100vw"
      />
    );
  }
  return (
    <Image
      src={cloudinarySrc(src, quality)}
      alt={alt}
      className={className}
      priority={priority}
      sizes="(max-width: 690px) 100vw, 50vw"
      width={1200}
      height={700}
    />
  );
}

export function PostCard({ post, copy }: { post: Post; copy: SiteSettings["copy"] }) {
  return (
    <article className="story-card">
      {post.imageUrl && (
        <Link className="story-image" href={`/post/${post.id}`} tabIndex={-1} aria-hidden="true">
          <SmartImage src={post.imageUrl} alt={post.imageAlt} className="cover" />
        </Link>
      )}
      <div className="story-copy">
        <h3><Link href={`/post/${post.id}`}>{post.title}</Link></h3>
        <p>{post.summary}</p>
        <Link className="text-link" href={`/post/${post.id}`}>{copy.readMoreLabel} <span className="link-arrow" aria-hidden="true" /></Link>
      </div>
    </article>
  );
}

export function UpdateRow({ post, copy }: { post: Post; copy: SiteSettings["copy"] }) {
  return (
    <article className="update-row">
      <div className="update-date">{post.date ? <time dateTime={post.date}>{formatDate(post.date)}</time> : copy.updateFallbackDateLabel}</div>
      <div><h3><Link href={`/post/${post.id}`}>{post.title}</Link></h3><p>{post.summary}</p></div>
      <Link className="text-link" href={`/post/${post.id}`}>{copy.readUpdateLabel} <span className="link-arrow" aria-hidden="true" /></Link>
    </article>
  );
}

export function TextBlocks({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>;
}
