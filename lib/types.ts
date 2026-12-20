export type DateStatus = "Tentative" | "Confirmed" | "To be announced";

export type SiteSettings = {
  brandName: string;
  brandMark: string;
  brandLogoUrl: string;
  brandLogoPublicId: string;
  brandLogoAlt: string;
  navLabels: { home: string; conclave: string; initiatives: string; updates: string };
  heroHeadline: string;
  heroSubtext: string;
  heroPrimaryLabel: string;
  heroPrimaryUrl: string;
  heroSecondaryLabel: string;
  heroSecondaryUrl: string;
  headerButtonLabel: string;
  headerButtonUrl: string;
  heroImageUrl: string;
  heroImagePublicId: string;
  heroImageAlt: string;
  footerText: string;
  footerLinks: Array<{ label: string; url: string }>;
  homepageMedia: {
    beforeInitiatives: Array<{ url: string; publicId: string; alt: string }>;
    latestUpdates: Array<{ url: string; publicId: string; alt: string }>;
  };
  premiumPanelBackgroundUrl: string;
  premiumPanelBackgroundPublicId: string;
  eventPanelBackgroundUrl: string;
  eventPanelBackgroundPublicId: string;
  copy: {
    upcomingLabel: string;
    eventDetailsLabel: string;
    initiativesHeading: string;
    allInitiativesLabel: string;
    updatesHeading: string;
    allUpdatesLabel: string;
    readMoreLabel: string;
    readUpdateLabel: string;
    noInitiativesText: string;
    noUpdatesText: string;
    initiativesIntro: string;
    updatesIntro: string;
    eventEyebrow: string;
    seeEventUpdatesLabel: string;
    dateLabel: string;
    locationLabel: string;
    venueTbaLabel: string;
    venueLabel: string;
    locationTbaLabel: string;
    dateTbaLabel: string;
    awardsHeading: string;
    conclaveDetailsLabel: string;
    updateFallbackDateLabel: string;
    tentativeSuffix: string;
    programmeHeading: string;
    participationHeading: string;
    participationAvailableText: string;
    participationUnavailableText: string;
    viewUpdatesLabel: string;
  };
};

export type EventData = {
  title: string;
  date: string;
  dateStatus: DateStatus;
  city: string;
  venue: string;
  summary: string;
  awards: string;
  registrationLabel: string;
  registrationUrl: string;
  heroImageUrl: string;
  heroImagePublicId: string;
  heroImageAlt: string;
};

export type EventTopic = {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
};

export type Post = {
  id: string;
  kind: "initiative" | "update";
  title: string;
  date: string;
  summary: string;
  body: string;
  imageUrl: string;
  imagePublicId: string;
  imageAlt: string;
  gallery: Array<{ url: string; publicId: string; alt: string }>;
  videoUrl: string;
  videoPublicId: string;
  linkLabel: string;
  linkUrl: string;
  published: boolean;
  sortOrder: number;
};

export type SiteContent = {
  settings: SiteSettings;
  event: EventData;
  topics: EventTopic[];
  posts: Post[];
};
