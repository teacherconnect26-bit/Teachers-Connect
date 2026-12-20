import { notFound } from "next/navigation";
import { Footer, Header } from "@/components/site-chrome";
import { PageIntro, SmartImage, TextBlocks } from "@/components/content";
import { getSiteContent } from "@/lib/content";
import { formatDate } from "@/components/content";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, content] = await Promise.all([params, getSiteContent()]);
  const post = content.posts.find((item) => item.id === id);
  if (!post) notFound();
  return (
    <>
      <Header settings={content.settings} active={post.kind === "initiative" ? "/initiatives" : "/updates"} />
      <main className="wrap">
        <PageIntro title={post.title} subtitle={post.summary} label={post.date ? formatDate(post.date) : undefined} />
        <article className="section">
          {post.imageUrl && <SmartImage src={post.imageUrl} alt={post.imageAlt} className="cover" />}
          <TextBlocks text={post.body} />
          {post.gallery.map((image, index) => <SmartImage key={`${image.publicId}-${index}`} src={image.url} alt={image.alt} />)}
          {post.videoUrl && <video controls src={post.videoUrl} />}
          {post.linkUrl && <a className="button" href={post.linkUrl}>{post.linkLabel || "Learn more"}</a>}
        </article>
      </main>
      <Footer settings={content.settings} />
    </>
  );
}
