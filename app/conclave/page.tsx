import Link from "next/link";
import { Footer, Header } from "@/components/site-chrome";
import { eventDate, PageIntro, TextBlocks } from "@/components/content";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function ConclavePage() {
  const { settings, event, topics } = await getSiteContent();
  const date = eventDate(event, settings.copy.dateTbaLabel, settings.copy.tentativeSuffix);
  return (
    <>
      <Header settings={settings} active="/conclave" />
      <main>
        <PageIntro title={event.title} subtitle={event.summary} label={settings.copy.eventEyebrow} />
        <section className="wrap section">
          <h2>{settings.copy.conclaveDetailsLabel}</h2>
          <p><strong>{settings.copy.dateLabel}:</strong> {date}</p>
          <p><strong>{settings.copy.locationLabel}:</strong> {event.venue || event.city || settings.copy.locationTbaLabel}</p>
          {event.awards && <><h2>{settings.copy.awardsHeading}</h2><TextBlocks text={event.awards} /></>}
          <h2>{settings.copy.programmeHeading}</h2>
          {topics.map((topic) => <article key={topic.id}><h3>{topic.title}</h3><p>{topic.description}</p></article>)}
          <Link className="button" href="/register">{event.registrationLabel || "Register Now"}</Link>
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
