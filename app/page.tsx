import Link from "next/link";
import { getSiteContent, postList } from "@/lib/content";
import { Header, Footer } from "@/components/site-chrome";
import { eventDate, locationLabel, PostCard, SmartImage, UpdateRow } from "@/components/content";
import RegistrationPopup from "@/components/registration-popup";
import { cloudinarySrc } from "@/lib/cloudinary-url";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getSiteContent();
  const initiatives = postList(content.posts, "initiative").slice(0, 2);
  const featuredUpdate = content.posts.find((post) => post.id === "guru-vandanam-2026");
  const updates = postList(content.posts, "update")
    .filter((post) => post.id !== featuredUpdate?.id)
    .slice(0, 3);
  const settings = content.settings;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header settings={settings} active="/" />
      <main id="main" tabIndex={-1}>
        <section
          className="conclave-details-section home-cover"
          aria-label="Education Conclave details"
          style={settings.eventPanelBackgroundUrl ? {
              "--event-panel-background": `url("${cloudinarySrc(settings.eventPanelBackgroundUrl, "100")}")`,
          } as React.CSSProperties : undefined}
        >
          <div className="wrap section conclave-details-inner">
            <div className="conclave-details-grid single-panel">
              <div className="conclave-details-heading">
                <p className="eyebrow">{settings.copy.upcomingLabel}</p>
                <h2>{content.event.title}</h2>
                <p className="conclave-details-tagline">Celebrating educational excellence, recognizing achievements, and inspiring the future of education.</p>
                <Link className="registration-callout" href="/register">Register Now <span className="link-arrow" aria-hidden="true" /></Link>
              </div>
              <article className="conclave-details-card partner-card">
                <img className="zee-logo" src={settings.homepageMedia.beforeInitiatives[0].url} alt="Zee Telugu News logo" />
                <p className="conclave-details-label">Media partner</p>
                <p>Official media partner for the National Education Conclave &amp; School Excellence Awards 2027.</p>
              </article>
              <article className="conclave-details-card date-card">
                <p className="conclave-details-label">Date</p>
                <div className="date-mark">10</div>
                <h2>January<br />2027 <small>(tentative)</small></h2>
              </article>
              <article className="conclave-details-card location-card">
                <p className="conclave-details-label">Location &amp; venue</p>
                <p className="venue-address">{content.event.venue || locationLabel(content.event) || "Hyderabad"}</p>
              </article>
            </div>
          </div>
        </section>
        <section className="hero">
          <div className="hero-photo"><SmartImage src={settings.heroImageUrl} alt={settings.heroImageAlt} className="cover" priority quality="100" /></div>
          <div className="wrap hero-inner"><div className="hero-copy">
            <h1>{(() => {
              const lines = settings.heroHeadline.split("\n");
              const finalLine = lines.pop();
              return <>{lines.map((line, index) => <span key={index}>{line}<br /></span>)}<em>{finalLine}</em></>;
            })()}</h1><p>{settings.heroSubtext}</p>
            <div className="actions">
              {settings.heroPrimaryLabel && <Link className="button button-gold" href={settings.heroPrimaryUrl}>{settings.heroPrimaryLabel}</Link>}
              {settings.heroSecondaryLabel && <Link className="button button-outline" href={settings.heroSecondaryUrl}>{settings.heroSecondaryLabel}</Link>}
            </div>
          </div></div>
        </section>
        <section className="wrap section">
          <div className="section-heading"><h2>{settings.copy.initiativesHeading}</h2><Link className="text-link" href="/initiatives">{settings.copy.allInitiativesLabel} <span className="link-arrow" aria-hidden="true" /></Link></div>
          {initiatives.length ? <div className="story-grid">{initiatives.map((post) => <PostCard key={post.id} post={post} copy={settings.copy} />)}</div> : <p>{settings.copy.noInitiativesText}</p>}
        </section>
        <section className="updates-section"><div className="wrap section">
          <div className="section-heading"><h2>{settings.copy.updatesHeading}</h2><Link className="text-link" href="/updates">{settings.copy.allUpdatesLabel} <span className="link-arrow" aria-hidden="true" /></Link></div>
          {featuredUpdate?.gallery.length ? <section className="home-update-gallery" aria-label="Guru Vandanam 2026 photographs">
            <div><p className="eyebrow">Latest update</p><h2>Guru Vandanam 2026</h2><p>Highlights from the Education Conclave and Teacher Awards.</p><Link className="text-link" href={`/post/${featuredUpdate.id}`}>View update <span className="link-arrow" aria-hidden="true" /></Link></div>
            <div className="home-photo-row guru-vandanam-row">{featuredUpdate.gallery.map((image, index) => <Link href={`/post/${featuredUpdate.id}`} key={`${image.publicId}-${index}`}><SmartImage src={image.url} alt={image.alt} quality="100" /></Link>)}</div>
          </section> : null}
          {updates.length ? updates.map((post) => <UpdateRow key={post.id} post={post} copy={settings.copy} />) : <p>{settings.copy.noUpdatesText}</p>}
        </div></section>
      </main>
      <Footer settings={settings} />
      <RegistrationPopup />
    </>
  );
}
