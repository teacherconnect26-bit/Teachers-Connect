import { Footer, Header } from "@/components/site-chrome";
import { PageIntro, UpdateRow } from "@/components/content";
import { getSiteContent, postList } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function UpdatesPage() {
  const { settings, posts } = await getSiteContent();
  const updates = postList(posts, "update");
  return (
    <>
      <Header settings={settings} active="/updates" />
      <main className="wrap">
        <PageIntro title={settings.copy.updatesHeading} subtitle={settings.copy.updatesIntro} />
        <section className="section">
          {updates.length
            ? updates.map((post) => <UpdateRow key={post.id} post={post} copy={settings.copy} />)
            : <p>{settings.copy.noUpdatesText}</p>}
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
