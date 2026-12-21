import { notFound } from "next/navigation";
import { getBlog, getBlogs } from "@/server/cms";
import { SITE_NAME, SITE_URL } from "@/app/data/site";
import BlogDetailClient from "./BlogDetailClient";

/* Posts are managed in Admin → Blog. New posts work without a rebuild. */
export async function generateStaticParams() {
  return (await getBlogs()).map((blog) => ({ slug: blog.slug }));
}

const abs = (u) => (!u ? undefined : /^https?:\/\//i.test(u) ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) return { robots: { index: false, follow: false } };
  const seo = blog.seo || {};
  const title = seo.title || `${blog.title} | ${SITE_NAME}`;
  const description = seo.description || blog.excerpt;
  const image = abs(seo.ogImage || blog.image);
  const url = `${SITE_URL}/blog/${slug}`;
  return {
    title,
    description,
    ...(seo.keywords?.length && { keywords: seo.keywords }),
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      ...(image && { images: [{ url: image }] }),
      ...(blog.publishDate && { publishedTime: blog.publishDate }),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image && { images: [image] }) },
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.seo?.description || blog.excerpt,
    ...(blog.image && { image: abs(blog.image) }),
    ...(blog.publishDate && { datePublished: blog.publishDate }),
    author: blog.author ? { "@type": "Person", name: blog.author } : { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
    ...(blog.seo?.keywords?.length && { keywords: blog.seo.keywords.join(", ") }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <BlogDetailClient blog={blog} />
    </>
  );
}
