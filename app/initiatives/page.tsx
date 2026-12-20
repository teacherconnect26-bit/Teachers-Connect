import { Footer, Header } from "@/components/site-chrome";
import { PageIntro, PostCard } from "@/components/content";
import { getSiteContent, postList } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function InitiativesPage() {
  const { settings, posts } = await getSiteContent();
  const initiatives = postList(posts, "initiative");
  return (
    <>
      <Header settings={settings} active="/initiatives" />
      <main className="wrap">
        <PageIntro title={settings.copy.initiativesHeading} subtitle={settings.copy.initiativesIntro} />
        <section className="section">
          {initiatives.length
            ? <div className="story-grid">{initiatives.map((post) => <PostCard key={post.id} post={post} copy={settings.copy} />)}</div>
            : <p>{settings.copy.noInitiativesText}</p>}
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
