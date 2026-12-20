import type { Post, SiteContent } from "./types";
import { normalizeSettings } from "./settings";

export function toEditorContent(data: {
  settings: { content: unknown };
  event: Record<string, unknown>;
  topics: Array<Record<string, unknown>>;
  posts: Array<Record<string, unknown>>;
}): SiteContent {
  return {
    settings: normalizeSettings(data.settings.content),
    event: {
      title: String(data.event.title),
      date: String(data.event.date ?? ""),
      dateStatus: data.event.date_status as SiteContent["event"]["dateStatus"],
      city: String(data.event.city ?? ""),
      venue: String(data.event.venue ?? ""),
      summary: String(data.event.summary ?? ""),
      awards: String(data.event.awards ?? ""),
      registrationLabel: String(data.event.registration_label ?? ""),
      registrationUrl: String(data.event.registration_url ?? ""),
      heroImageUrl: String(data.event.hero_image_url ?? ""),
      heroImagePublicId: String(data.event.hero_image_public_id ?? ""),
      heroImageAlt: String(data.event.hero_image_alt ?? ""),
    },
    topics: data.topics.map((topic) => ({
      id: String(topic.id),
      title: String(topic.title),
      description: String(topic.description),
      sortOrder: Number(topic.sort_order),
    })),
    posts: data.posts.map((post): Post => ({
      id: String(post.id),
      kind: post.kind as Post["kind"],
      title: String(post.title),
      date: String(post.date ?? ""),
      summary: String(post.summary),
      body: String(post.body),
      imageUrl: String(post.image_url ?? ""),
      imagePublicId: String(post.image_public_id ?? ""),
      imageAlt: String(post.image_alt ?? ""),
      gallery: Array.isArray(post.media_gallery) ? post.media_gallery.map((item: Record<string, unknown>) => ({
        url: String(item.url ?? ""),
        publicId: String(item.publicId ?? ""),
        alt: String(item.alt ?? ""),
      })) : [],
      videoUrl: String(post.video_url ?? ""),
      videoPublicId: String(post.video_public_id ?? ""),
      linkLabel: String(post.link_label ?? ""),
      linkUrl: String(post.link_url ?? ""),
      published: Boolean(post.published),
      sortOrder: Number(post.sort_order),
    })),
  };
}
