import type { SiteSettings } from "./types";

export const defaultSettings: SiteSettings = {
  brandName: "Teachers Connect",
  brandMark: "tc",
  brandLogoUrl: "",
  brandLogoPublicId: "",
  brandLogoAlt: "Teachers Connect logo",
  navLabels: {
    home: "Home",
    conclave: "Conclave",
    initiatives: "Initiatives",
    updates: "Updates",
  },
  heroHeadline: "Bringing schools\nand teachers\ntogether.",
  heroSubtext: "Explore the Education Conclave, teacher recruitment and professional development from Teachers Connect.",
  heroPrimaryLabel: "Explore the conclave",
  heroPrimaryUrl: "/conclave",
  heroSecondaryLabel: "View initiatives",
  heroSecondaryUrl: "/initiatives",
  headerButtonLabel: "Conclave details",
  headerButtonUrl: "/conclave",
  heroImageUrl: "",
  heroImagePublicId: "",
  heroImageAlt: "Teachers and school leaders gathered for an education programme",
  footerText: "Events and initiatives for teachers and schools.",
  footerLinks: [
    { label: "Education Conclave", url: "/conclave" },
    { label: "Initiatives", url: "/initiatives" },
    { label: "Updates", url: "/updates" },
    { label: "Content editor", url: "/edit" },
  ],
  homepageMedia: {
    beforeInitiatives: [],
    latestUpdates: [],
  },
  premiumPanelBackgroundUrl: "",
  premiumPanelBackgroundPublicId: "",
  eventPanelBackgroundUrl: "",
  eventPanelBackgroundPublicId: "",
  copy: {
    upcomingLabel: "Upcoming conclave",
    eventDetailsLabel: "Register Now",
    initiativesHeading: "Our Initiatives",
    allInitiativesLabel: "All initiatives",
    updatesHeading: "Latest Updates",
    allUpdatesLabel: "All updates",
    readMoreLabel: "Read more",
    readUpdateLabel: "Read update",
    noInitiativesText: "New initiatives will appear here.",
    noUpdatesText: "New announcements will appear here.",
    initiativesIntro: "Explore Teachers Connect programmes for recruitment and teacher development.",
    updatesIntro: "Announcements about the conclave and other Teachers Connect initiatives.",
    eventEyebrow: "Teachers Connect event",
    seeEventUpdatesLabel: "See event updates",
    dateLabel: "Date",
    locationLabel: "Location",
    venueTbaLabel: "To be announced",
    venueLabel: "Venue",
    locationTbaLabel: "Location to be announced",
    dateTbaLabel: "Date to be announced",
    awardsHeading: "School Excellence Awards",
    conclaveDetailsLabel: "Conclave details",
    updateFallbackDateLabel: "Conclave update",
    tentativeSuffix: " (tentative)",
    programmeHeading: "Programme topics",
    participationHeading: "Participation",
    participationAvailableText: "Use the participation link for current details.",
    participationUnavailableText: "Participation details will appear here when available.",
    viewUpdatesLabel: "View updates",
  },
};

export function normalizeSettings(input: unknown): SiteSettings {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<SiteSettings>;
  return {
    ...defaultSettings,
    ...raw,
    navLabels: { ...defaultSettings.navLabels, ...raw.navLabels },
    footerLinks: Array.isArray(raw.footerLinks) ? raw.footerLinks : defaultSettings.footerLinks,
    homepageMedia: {
      beforeInitiatives: Array.isArray(raw.homepageMedia?.beforeInitiatives)
        ? raw.homepageMedia.beforeInitiatives
        : [],
      latestUpdates: Array.isArray(raw.homepageMedia?.latestUpdates)
        ? raw.homepageMedia.latestUpdates
        : [],
    },
    premiumPanelBackgroundUrl: typeof raw.premiumPanelBackgroundUrl === "string"
      ? raw.premiumPanelBackgroundUrl
      : "",
    premiumPanelBackgroundPublicId: typeof raw.premiumPanelBackgroundPublicId === "string"
      ? raw.premiumPanelBackgroundPublicId
      : "",
    eventPanelBackgroundUrl: typeof raw.eventPanelBackgroundUrl === "string"
      ? raw.eventPanelBackgroundUrl
      : "",
    eventPanelBackgroundPublicId: typeof raw.eventPanelBackgroundPublicId === "string"
      ? raw.eventPanelBackgroundPublicId
      : "",
    copy: { ...defaultSettings.copy, ...raw.copy },
  };
}
