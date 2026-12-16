import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { blogPosts, type BlogPost } from "@/data/blog-posts";

interface GuideLinksProps {
  eyebrow: string;
  heading: string;
  intro?: string;
  /**
   * Posts to link, in display order. Leave out to link every post,
   * newest first, so new posts are linked here automatically.
   */
  slugs?: string[];
  /** Use the light grey surface background instead of white. */
  surface?: boolean;
}

function postsFor(slugs?: string[]): BlogPost[] {
  if (!slugs) {
    return [...blogPosts].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }
  return slugs.map((slug) => {
    const post = blogPosts.find((p) => p.slug === slug);
    // Fail the build rather than link to a post that was renamed or merged
    // (merged posts only survive as redirects in next.config.ts).
    if (!post) {
      throw new Error(`GuideLinks: no blog post with slug "${slug}"`);
    }
    return post;
  });
}

/**
 * Server-rendered links from product pages to blog posts, so every post is
 * reachable from pages Google already indexes. Keep this a server component:
 * it imports blogPosts, which holds every post's full HTML.
 */
export default function GuideLinks({
  eyebrow,
  heading,
  intro,
  slugs,
  surface = false,
}: GuideLinksProps) {
  const posts = postsFor(slugs);

  return (
    <section className={`py-24 ${surface ? "bg-surface" : "bg-white"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-foreground">
            {heading}
          </h2>
          {intro && <p className="mt-4 text-lg text-text">{intro}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex items-start gap-3 bg-white border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-md transition-all"
            >
              <FileText className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <span>
                <span className="block text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">
                  {post.title}
                </span>
                <span className="mt-2 block text-sm text-text leading-relaxed line-clamp-3">
                  {post.description}
                </span>
              </span>
            </Link>
          ))}
        </div>

        {slugs && (
          <div className="mt-10 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
            >
              All guides
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
