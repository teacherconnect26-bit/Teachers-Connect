import { createPublicClient } from "./supabase/public";
import { normalizeSettings } from "./settings";
import type { Post, SiteContent } from "./types";

export async function getSiteContent(): Promise<SiteContent> {
  const supabase = createPublicClient();
  const [settingsResult, eventResult, topicsResult, postsResult] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).single(),
    supabase.from("event").select("*").eq("id", 1).single(),
    supabase.from("event_topics").select("*").order("sort_order"),
    supabase.from("posts").select("*").eq("published", true).order("sort_order"),
  ]);
  const error = [settingsResult, eventResult, topicsResult, postsResult].find((result) => result.error)?.error;
  if (error) throw error;
  if (!settingsResult.data || !eventResult.data || !topicsResult.data || !postsResult.data) {
    throw new Error("Site content is unavailable.");
  }

  const settings = normalizeSettings(settingsResult.data.content);
  const event = eventResult.data;
  return {
    settings,
    event: {
      title: event.title,
      date: event.date ?? "",
      dateStatus: event.date_status,
      city: event.city,
      venue: event.venue,
      summary: event.summary,
      awards: event.awards,
      registrationLabel: event.registration_label,
      registrationUrl: event.registration_url,
      heroImageUrl: event.hero_image_url,
      heroImagePublicId: event.hero_image_public_id,
      heroImageAlt: event.hero_image_alt,
    },
    topics: topicsResult.data.map((topic) => ({
      id: topic.id,
      title: topic.title,
      description: topic.description,
      sortOrder: topic.sort_order,
    })),
    posts: postsResult.data.map((post): Post => ({
      id: post.id,
      kind: post.kind,
      title: post.title,
      date: post.date ?? "",
      summary: post.summary,
      body: post.body,
      imageUrl: post.image_url,
      imagePublicId: post.image_public_id,
      imageAlt: post.image_alt,
      gallery: Array.isArray(post.media_gallery) ? post.media_gallery.map((item: {
        url: string; publicId: string; alt: string;
      }) => ({ url: item.url, publicId: item.publicId, alt: item.alt })) : [],
      videoUrl: post.video_url ?? "",
      videoPublicId: post.video_public_id ?? "",
      linkLabel: post.link_label,
      linkUrl: post.link_url,
      published: post.published,
      sortOrder: post.sort_order,
    })),
  };
}

export function postList(posts: Post[], kind: Post["kind"]) {
  return posts.filter((post) => post.kind === kind).sort((a, b) => a.sortOrder - b.sortOrder);
}
