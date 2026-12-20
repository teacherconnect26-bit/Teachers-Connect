import type { EventData, EventTopic, Post, SiteContent, SiteSettings } from "./types";

const dateStatuses = ["Tentative", "Confirmed", "To be announced"] as const;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(value: unknown, label: string, max: number, required = false) {
  if (typeof value !== "string") throw new Error(`${label} must be text.`);
  const clean = value.trim();
  if (required && !clean) throw new Error(`${label} is required.`);
  if (clean.length > max) throw new Error(`${label} must be ${max} characters or fewer.`);
  return clean;
}

function date(value: unknown, label: string) {
  const clean = text(value, label, 10);
  if (!clean) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) throw new Error(`${label} must be a valid date.`);
  const parsed = new Date(`${clean}T00:00:00Z`);
  if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== clean) {
    throw new Error(`${label} must be a valid date.`);
  }
  return clean;
}

function url(value: unknown, label: string) {
  const clean = text(value, label, 1600);
  if (!clean) return "";
  if (clean.startsWith("/") && !clean.startsWith("//")) return clean;
  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    throw new Error(`${label} must be a valid HTTPS link.`);
  }
  if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
    throw new Error(`${label} must be a valid HTTPS link.`);
  }
  return parsed.href;
}

function cloudinaryUrl(value: unknown, label: string) {
  const clean = url(value, label);
  if (!clean) return "";
  const parsed = new URL(clean);
  if (parsed.hostname !== "res.cloudinary.com" || !parsed.pathname.includes("/image/upload/")) {
    throw new Error(`${label} must be a Cloudinary image URL.`);
  }
  return clean;
}

function imagePair(urlValue: unknown, publicIdValue: unknown, label: string) {
  const imageUrl = cloudinaryUrl(urlValue, label);
  const publicId = text(publicIdValue, `${label} public ID`, 255);
  if (Boolean(imageUrl) !== Boolean(publicId)) throw new Error(`Enter both the ${label.toLowerCase()} URL and public ID.`);
  if (publicId && !/^teachers-connect\/(?:site|posts)\/[\w-]+$/.test(publicId)) {
    throw new Error(`${label} public ID is invalid.`);
  }
  return [imageUrl, publicId] as const;
}

function linkPair(labelValue: unknown, urlValue: unknown, prefix: string) {
  const label = text(labelValue, `${prefix} label`, 60);
  const href = url(urlValue, `${prefix} link`);
  if (Boolean(label) !== Boolean(href)) throw new Error(`Enter both the ${prefix.toLowerCase()} label and link.`);
  return [label, href] as const;
}

export function validateSettings(input: Partial<SiteSettings>): SiteSettings {
  const nav = input.navLabels as Partial<SiteSettings["navLabels"]> | undefined;
  const copy = input.copy ?? {
    upcomingLabel: "",
    eventDetailsLabel: "",
    initiativesHeading: "",
    allInitiativesLabel: "",
    updatesHeading: "",
    allUpdatesLabel: "",
    readMoreLabel: "",
    readUpdateLabel: "",
    noInitiativesText: "",
    noUpdatesText: "",
    initiativesIntro: "",
    updatesIntro: "",
    eventEyebrow: "",
    seeEventUpdatesLabel: "",
    dateLabel: "",
    locationLabel: "",
    venueTbaLabel: "",
    venueLabel: "",
    locationTbaLabel: "",
    dateTbaLabel: "",
    awardsHeading: "",
    conclaveDetailsLabel: "",
    updateFallbackDateLabel: "",
    tentativeSuffix: "",
    programmeHeading: "",
    participationHeading: "",
    participationAvailableText: "",
    participationUnavailableText: "",
    viewUpdatesLabel: "",
  };
  const links = Array.isArray(input.footerLinks) ? input.footerLinks : [];
  if (links.length > 12) throw new Error("Use up to twelve footer links.");
  const validatedLinks = links.map((item) => {
    const [label, href] = linkPair(item?.label, item?.url, "Footer");
    if (!label) throw new Error("Footer links require a label and URL.");
    return { label, url: href };
  });
  const [primaryLabel, primaryUrl] = linkPair(input.heroPrimaryLabel, input.heroPrimaryUrl, "Primary hero");
  const [secondaryLabel, secondaryUrl] = linkPair(input.heroSecondaryLabel, input.heroSecondaryUrl, "Secondary hero");
  const [headerButtonLabel, headerButtonUrl] = linkPair(input.headerButtonLabel, input.headerButtonUrl, "Header button");
  const homepageMedia = input.homepageMedia ?? { beforeInitiatives: [], latestUpdates: [] };
  const validateMedia = (images: unknown, label: string) => {
    if (!Array.isArray(images) || images.length > 24) throw new Error(`${label} must contain up to 24 images.`);
    return images.map((item, index) => {
      const [url, publicId] = imagePair(item?.url, item?.publicId, `${label} image ${index + 1}`);
      return {
        url,
        publicId,
        alt: text(item?.alt, `${label} image ${index + 1} alt text`, 180),
      };
    });
  };
  const [heroImageUrl, heroImagePublicId] = imagePair(input.heroImageUrl, input.heroImagePublicId, "Hero image");
  const [brandLogoUrl, brandLogoPublicId] = imagePair(
    input.brandLogoUrl,
    input.brandLogoPublicId,
    "Brand logo",
  );
  return {
    brandName: text(input.brandName, "Brand name", 80, true),
    brandMark: text(input.brandMark, "Brand mark", 8, true),
    brandLogoUrl,
    brandLogoPublicId,
    brandLogoAlt: text(input.brandLogoAlt, "Brand logo alt text", 180),
    navLabels: {
      home: text(nav?.home, "Home navigation label", 40, true),
      conclave: text(nav?.conclave, "Conclave navigation label", 40, true),
      initiatives: text(nav?.initiatives, "Initiatives navigation label", 40, true),
      updates: text(nav?.updates, "Updates navigation label", 40, true),
    },
    heroHeadline: text(input.heroHeadline, "Hero headline", 180, true),
    heroSubtext: text(input.heroSubtext, "Hero subtext", 560, true),
    heroPrimaryLabel: primaryLabel,
    heroPrimaryUrl: primaryUrl,
    heroSecondaryLabel: secondaryLabel,
    heroSecondaryUrl: secondaryUrl,
    headerButtonLabel,
    headerButtonUrl,
    heroImageUrl,
    heroImagePublicId,
    heroImageAlt: text(input.heroImageAlt, "Hero image alt text", 180),
    footerText: text(input.footerText, "Footer text", 400),
    footerLinks: validatedLinks,
    homepageMedia: {
      beforeInitiatives: validateMedia(homepageMedia.beforeInitiatives, "Homepage before-initiatives"),
      latestUpdates: validateMedia(homepageMedia.latestUpdates, "Homepage latest-updates"),
    },
    premiumPanelBackgroundUrl: cloudinaryUrl(input.premiumPanelBackgroundUrl, "Premium panel background"),
    premiumPanelBackgroundPublicId: text(input.premiumPanelBackgroundPublicId, "Premium panel background public ID", 255),
    eventPanelBackgroundUrl: cloudinaryUrl(input.eventPanelBackgroundUrl, "Event panel background"),
    eventPanelBackgroundPublicId: text(input.eventPanelBackgroundPublicId, "Event panel background public ID", 255),
    copy: {
      upcomingLabel: text(copy.upcomingLabel, "Upcoming label", 60, true),
      eventDetailsLabel: text(copy.eventDetailsLabel, "Event details label", 60, true),
      initiativesHeading: text(copy.initiativesHeading, "Initiatives heading", 80, true),
      allInitiativesLabel: text(copy.allInitiativesLabel, "All initiatives label", 60, true),
      updatesHeading: text(copy.updatesHeading, "Updates heading", 80, true),
      allUpdatesLabel: text(copy.allUpdatesLabel, "All updates label", 60, true),
      readMoreLabel: text(copy.readMoreLabel, "Read more label", 60, true),
      readUpdateLabel: text(copy.readUpdateLabel, "Read update label", 60, true),
      noInitiativesText: text(copy.noInitiativesText, "No initiatives text", 180, true),
      noUpdatesText: text(copy.noUpdatesText, "No updates text", 180, true),
      initiativesIntro: text(copy.initiativesIntro, "Initiatives introduction", 560, true),
      updatesIntro: text(copy.updatesIntro, "Updates introduction", 560, true),
      eventEyebrow: text(copy.eventEyebrow, "Event eyebrow", 80, true),
      seeEventUpdatesLabel: text(copy.seeEventUpdatesLabel, "See event updates label", 60, true),
      dateLabel: text(copy.dateLabel, "Date label", 40, true),
      locationLabel: text(copy.locationLabel, "Location label", 40, true),
      venueTbaLabel: text(copy.venueTbaLabel, "Venue announcement label", 80, true),
      venueLabel: text(copy.venueLabel, "Venue label", 40, true),
      locationTbaLabel: text(copy.locationTbaLabel, "Location announcement label", 80, true),
      dateTbaLabel: text(copy.dateTbaLabel, "Date announcement label", 80, true),
      awardsHeading: text(copy.awardsHeading, "Awards heading", 80, true),
      conclaveDetailsLabel: text(copy.conclaveDetailsLabel, "Conclave details label", 60, true),
      updateFallbackDateLabel: text(copy.updateFallbackDateLabel, "Update fallback date label", 80, true),
      tentativeSuffix: text(copy.tentativeSuffix, "Tentative date suffix", 30, true),
      programmeHeading: text(copy.programmeHeading, "Programme heading", 80, true),
      participationHeading: text(copy.participationHeading, "Participation heading", 80, true),
      participationAvailableText: text(copy.participationAvailableText, "Participation available text", 240, true),
      participationUnavailableText: text(copy.participationUnavailableText, "Participation unavailable text", 240, true),
      viewUpdatesLabel: text(copy.viewUpdatesLabel, "View updates label", 60, true),
    },
  };
}

export function validateEvent(input: Partial<EventData>): EventData {
  if (!dateStatuses.includes(input.dateStatus as (typeof dateStatuses)[number])) {
    throw new Error("Choose an event date status.");
  }
  const eventDate = date(input.date, "Event date");
  if (input.dateStatus !== "To be announced" && !eventDate) {
    throw new Error("Enter an event date or set the date status to To be announced.");
  }
  const [registrationLabel, registrationUrl] = linkPair(
    input.registrationLabel,
    input.registrationUrl,
    "Participation",
  );
  const [heroImageUrl, heroImagePublicId] = imagePair(
    input.heroImageUrl,
    input.heroImagePublicId,
    "Conclave hero image",
  );
  return {
    title: text(input.title, "Event title", 110, true),
    date: eventDate,
    dateStatus: input.dateStatus as EventData["dateStatus"],
    city: text(input.city, "City", 80),
    venue: text(input.venue, "Venue", 220),
    summary: text(input.summary, "Event introduction", 560, true),
    awards: text(input.awards, "Awards description", 2000),
    registrationLabel,
    registrationUrl,
    heroImageUrl,
    heroImagePublicId,
    heroImageAlt: text(input.heroImageAlt, "Conclave hero image alt text", 180),
  };
}

export function validateTopic(input: Partial<EventTopic>, sortOrder: number): EventTopic {
  const id = text(input.id, "Topic ID", 100, true);
  if (!slugPattern.test(id)) throw new Error("Topic IDs can contain lowercase letters, numbers and hyphens.");
  return {
    id,
    title: text(input.title, "Programme topic title", 75, true),
    description: text(input.description, "Programme topic description", 350, true),
    sortOrder,
  };
}

export function validatePost(input: Partial<Post>, sortOrder: number): Post {
  if (!input.kind || !["initiative", "update"].includes(input.kind)) {
    throw new Error("Choose an initiative or update.");
  }
  const id = text(input.id, "Post ID", 100, true);
  if (!slugPattern.test(id)) throw new Error("Post IDs can contain lowercase letters, numbers and hyphens.");
  const [linkLabel, linkUrl] = linkPair(input.linkLabel, input.linkUrl, "Optional");
  const [imageUrl, imagePublicId] = imagePair(input.imageUrl, input.imagePublicId, "Post image");
  if (!Array.isArray(input.gallery) || input.gallery.length > 24) {
    throw new Error("Use up to 24 gallery images.");
  }
  const gallery = input.gallery.map((item, index) => {
    const [url, publicId] = imagePair(item?.url, item?.publicId, `Gallery image ${index + 1}`);
    return {
      url,
      publicId,
      alt: text(item?.alt, `Gallery image ${index + 1} alt text`, 180),
    };
  });
  const videoUrl = text(input.videoUrl, "Post video URL", 1600);
  const videoPublicId = text(input.videoPublicId, "Post video public ID", 255);
  if (Boolean(videoUrl) !== Boolean(videoPublicId)) {
    throw new Error("Enter both the post video URL and public ID.");
  }
  if (videoUrl) {
    const parsed = new URL(videoUrl);
    if (parsed.hostname !== "res.cloudinary.com" || !parsed.pathname.includes("/video/upload/")) {
      throw new Error("Post video URL must be a Cloudinary video URL.");
    }
    if (!/^teachers-connect\/(?:site|posts)\/[\w-]+$/.test(videoPublicId)) {
      throw new Error("Post video public ID is invalid.");
    }
  }
  return {
    id,
    kind: input.kind,
    title: text(input.title, "Post title", 105, true),
    date: date(input.date, "Post date"),
    summary: text(input.summary, "Post summary", 280, true),
    body: text(input.body, "Post body", 16000),
    imageUrl,
    imagePublicId,
    imageAlt: text(input.imageAlt, "Post image alt text", 180),
    gallery,
    videoUrl,
    videoPublicId,
    linkLabel,
    linkUrl,
    published: typeof input.published === "boolean"
      ? input.published
      : (() => { throw new Error("Published status must be true or false."); })(),
    sortOrder,
  };
}

export function validateContent(input: Partial<SiteContent>): SiteContent {
  if (!Array.isArray(input.topics) || input.topics.length > 8) throw new Error("Use up to eight programme topics.");
  if (!Array.isArray(input.posts) || input.posts.length > 250) throw new Error("Use up to 250 posts.");
  const topics = input.topics.map((topic, index) => validateTopic(topic, index));
  const posts = input.posts.map((post, index) => validatePost(post, index));
  if (new Set(topics.map((topic) => topic.id)).size !== topics.length) throw new Error("Topic IDs must be unique.");
  if (new Set(posts.map((post) => post.id)).size !== posts.length) throw new Error("Post IDs must be unique.");
  return {
    settings: validateSettings(input.settings ?? {}),
    event: validateEvent(input.event ?? {}),
    topics,
    posts,
  };
}
