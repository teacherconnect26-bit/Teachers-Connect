create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  content jsonb not null
);

create table if not exists public.event (
  id smallint primary key default 1 check (id = 1),
  title text not null,
  date date,
  date_status text not null check (date_status in ('Tentative', 'Confirmed', 'To be announced')),
  city text not null default '',
  venue text not null default '',
  summary text not null,
  awards text not null default '',
  registration_label text not null default '',
  registration_url text not null default '',
  hero_image_url text not null default '',
  hero_image_public_id text not null default '',
  hero_image_alt text not null default ''
);

create table if not exists public.event_topics (
  id text primary key check (id ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  description text not null,
  sort_order integer not null default 0
);

create table if not exists public.posts (
  id text primary key check (id ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  kind text not null check (kind in ('initiative', 'update')),
  title text not null,
  date date,
  summary text not null,
  body text not null default '',
  image_url text not null default '',
  image_public_id text not null default '',
  image_alt text not null default '',
  media_gallery jsonb not null default '[]'::jsonb,
  video_url text not null default '',
  video_public_id text not null default '',
  link_label text not null default '',
  link_url text not null default '',
  published boolean not null default true,
  sort_order integer not null default 0
);

alter table public.posts add column if not exists media_gallery jsonb not null default '[]'::jsonb;
alter table public.posts add column if not exists video_url text not null default '';
alter table public.posts add column if not exists video_public_id text not null default '';

grant select on table public.site_settings to anon;
grant select on table public.event to anon;
grant select on table public.event_topics to anon;
grant select on table public.posts to anon;

grant select, insert, update, delete on table public.site_settings to authenticated;
grant select, insert, update, delete on table public.event to authenticated;
grant select, insert, update, delete on table public.event_topics to authenticated;
grant select, insert, update, delete on table public.posts to authenticated;
grant select, insert, update, delete on table public.site_settings to service_role;
grant select, insert, update, delete on table public.event to service_role;
grant select, insert, update, delete on table public.event_topics to service_role;
grant select, insert, update, delete on table public.posts to service_role;

alter table public.site_settings enable row level security;
alter table public.event enable row level security;
alter table public.event_topics enable row level security;
alter table public.posts enable row level security;

drop policy if exists "Public can read settings" on public.site_settings;
create policy "Public can read settings" on public.site_settings for select using (true);
drop policy if exists "Public can read event" on public.event;
create policy "Public can read event" on public.event for select using (true);
drop policy if exists "Public can read topics" on public.event_topics;
create policy "Public can read topics" on public.event_topics for select using (true);
drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts" on public.posts for select using (published);

drop policy if exists "Authenticated admins manage settings" on public.site_settings;
create policy "Authenticated admins manage settings" on public.site_settings
  for all to authenticated using (true) with check (true);
drop policy if exists "Authenticated admins manage event" on public.event;
create policy "Authenticated admins manage event" on public.event
  for all to authenticated using (true) with check (true);
drop policy if exists "Authenticated admins manage topics" on public.event_topics;
create policy "Authenticated admins manage topics" on public.event_topics
  for all to authenticated using (true) with check (true);
drop policy if exists "Authenticated admins manage posts" on public.posts;
create policy "Authenticated admins manage posts" on public.posts
  for all to authenticated using (true) with check (true);

insert into public.site_settings (id, content) values (1, '{
  "brandName": "Teachers Connect",
  "brandMark": "tc",
  "brandLogoUrl": "",
  "brandLogoPublicId": "",
  "brandLogoAlt": "Teachers Connect logo",
  "navLabels": {
    "home": "Home",
    "conclave": "Conclave",
    "initiatives": "Initiatives",
    "updates": "Updates"
  },
  "heroHeadline": "Bringing schools\nand teachers\ntogether.",
  "heroSubtext": "Explore the Education Conclave, teacher recruitment and professional development from Teachers Connect.",
  "heroPrimaryLabel": "Explore the conclave",
  "heroPrimaryUrl": "/conclave",
  "heroSecondaryLabel": "View initiatives",
  "heroSecondaryUrl": "/initiatives",
  "headerButtonLabel": "Conclave details",
  "headerButtonUrl": "/conclave",
  "heroImageUrl": "",
  "heroImagePublicId": "",
  "heroImageAlt": "Teachers and school leaders gathered for an education programme",
  "footerText": "Events and initiatives for teachers and schools.",
  "footerLinks": [
    {"label": "Education Conclave", "url": "/conclave"},
    {"label": "Initiatives", "url": "/initiatives"},
    {"label": "Updates", "url": "/updates"},
    {"label": "Content editor", "url": "/edit"}
  ],
  "homepageMedia": {
    "beforeInitiatives": [],
    "latestUpdates": []
  },
  "copy": {
    "upcomingLabel": "Upcoming conclave",
    "eventDetailsLabel": "Event details",
    "initiativesHeading": "Our Initiatives",
    "allInitiativesLabel": "All initiatives",
    "updatesHeading": "Latest Updates",
    "allUpdatesLabel": "All updates",
    "readMoreLabel": "Read more",
    "readUpdateLabel": "Read update",
    "noInitiativesText": "New initiatives will appear here.",
    "noUpdatesText": "New announcements will appear here.",
    "initiativesIntro": "Explore Teachers Connect programmes for recruitment and teacher development.",
    "updatesIntro": "Announcements about the conclave and other Teachers Connect initiatives.",
    "eventEyebrow": "Teachers Connect event",
    "seeEventUpdatesLabel": "See event updates",
    "dateLabel": "Date",
    "locationLabel": "Location",
    "venueTbaLabel": "To be announced",
    "venueLabel": "Venue",
    "locationTbaLabel": "Location to be announced",
    "dateTbaLabel": "Date to be announced",
    "awardsHeading": "School Excellence Awards",
    "conclaveDetailsLabel": "Conclave details",
    "updateFallbackDateLabel": "Conclave update",
    "tentativeSuffix": " (tentative)",
    "programmeHeading": "Programme topics",
    "participationHeading": "Participation",
    "participationAvailableText": "Use the participation link for current details.",
    "participationUnavailableText": "Participation details will appear here when available.",
    "viewUpdatesLabel": "View updates"
  }
}'::jsonb)
on conflict (id) do nothing;

insert into public.event (
  id, title, date, date_status, city, venue, summary, awards,
  registration_label, registration_url, hero_image_url, hero_image_public_id, hero_image_alt
) values (
  1,
  'Education Conclave & School Excellence Awards 2027',
  '2027-01-10',
  'Tentative',
  'Hyderabad',
  'Telangana Integrated Command and Control Centre (TGICCC), Road No. 12, adjacent to Puri Jagannath Temple, Bhavani Nagar, Banjara Hills, Hyderabad, Telangana 500034',
  'A proposed one-day gathering for school correspondents, principals, teachers and education leaders to discuss school practice and recognise documented improvements.',
  'The proposed School Excellence Awards will recognise evidence of improvement in areas such as teaching and learning, inclusion, teacher development and school leadership. Nomination criteria and the assessment process will be announced before nominations open.',
  '',
  '',
  '',
  '',
  'Teachers and school leaders at the Education Conclave'
) on conflict (id) do update set venue = excluded.venue;

insert into public.event_topics (id, title, description, sort_order) values
  ('teaching-and-learning', 'Teaching and learning', 'Practical discussions on student progress, classroom practice and teacher development.', 0),
  ('technology-in-schools', 'Technology in schools', 'A moderated debate on using technology and AI to support learning.', 1),
  ('school-leadership', 'School leadership', 'Conversations on school sustainability, parent engagement and improvement.', 2)
on conflict (id) do nothing;

insert into public.posts (
  id, kind, title, date, summary, body, image_url, image_public_id, image_alt,
  link_label, link_url, published, sort_order
) values
  (
    'teacher-recruitment',
    'initiative',
    'Teacher Recruitment Portal',
    '2026-11-05',
    'A prototype to help teachers find suitable roles and schools find teachers who fit their requirements.',
    E'Teachers can create a profile with their subjects, grades, experience and availability. They can explore full-time and part-time roles in curricular and co-curricular teaching.\n\nSchools can post a vacancy, review matches and shortlist candidates. The prototype also shows how schools and teachers can give feedback after a teacher joins.',
    '', '', 'Teachers reviewing recruitment opportunities',
    '', '', true, 0
  ),
  (
    'teacher-development',
    'initiative',
    'Teacher Development',
    '2026-11-03',
    'Induction for new teachers and practical development opportunities for teachers at different stages of their careers.',
    E'The induction pathway focuses on lesson planning, classroom routines and communication. Teachers can also explore focused support for specific skills identified through feedback.\n\nPlanned workshops include foundational phonics and practical preparation of classroom teaching materials. Programme dates and participation details will be shared here when available.',
    '', '', 'A teacher participating in professional development',
    '', '', true, 1
  ),
  (
    'education-conclave-planning',
    'update',
    'Planning the Education Conclave in Hyderabad',
    null,
    'The proposed programme includes seminars, panel discussions and School Excellence Awards. The date remains tentative.',
    E'Teachers Connect is planning a one-day Education Conclave in Hyderabad. The proposed programme includes sessions on teaching and learning, technology, and school leadership.\n\nCheck the Education Conclave page for the current date and venue information, and for participation details when they open.',
    '', '', 'Education Conclave planning session',
    '', '', true, 0
  )
on conflict (id) do nothing;
