import { sanityFetch } from '@/lib/sanity/live'
import { articleBySlugQuery, latestArticlesQuery, featuredFactCheckQuery } from '@/lib/sanity/queries'
import { PortableText } from '@portabletext/react'
import Image from 'next/image'
import { urlForImage } from '@/lib/sanity/image'
import { ArticleCard } from '@/components/ArticleCard'
import { OptimizedImage } from '@/components/OptimizedImage'
import { TagBadge } from '@/components/TagBadge'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { FactCheckCard } from '@/components/FactCheckCard'
import { FactCheckLink } from '@/components/FactCheckLink'
import { format } from 'date-fns'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Clock, AlertTriangle, ExternalLink } from 'lucide-react'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { AuthorLink } from '@/components/AuthorLink'
import { AuthorBadge } from '@/components/AuthorBadge'
import { BookmarkButton } from '@/components/BookmarkButton'
import { TrustMeter } from '@/components/TrustMeter'
import { EditorNotes } from '@/components/EditorNotes'
import { AdSlot } from '@/components/AdSlot'
import { newsArticleSchema } from '@/lib/schema'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { data: article } = await sanityFetch({ query: articleBySlugQuery, params: { slug } })
  if (!article) return {}
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: article.mainImage
        ? [urlForImage(article.mainImage).width(1200).height(630).fit('crop').auto('format').quality(85).url()]
        : [],
    },
    twitter: { card: 'summary_large_image', title: article.title, description: article.excerpt },
  }
}

function getDisplayCaption(text?: string, articleTitle?: string): string | null {
  const cleaned = (text || '').trim()
  if (cleaned.length < 12) return null
  if (/^[\W_]+$/.test(cleaned)) return null
  if (/^(image|photo|picture|thumbnail|img|caption|untitled|n\/a|none)$/i.test(cleaned)) return null
  if (articleTitle && cleaned.toLowerCase() === articleTitle.trim().toLowerCase()) return null
  return cleaned
}

const ptComponents = {
  types: {
    image: ({ value }: any) => {
      const caption = getDisplayCaption(value.caption || value.alt)
      return (
        <figure className="my-8">
          <OptimizedImage
            src={value}
            alt={value.alt || ''}
            width={1440}
            height={810}
            mode="editorial"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 860px"
          />
          {caption && (
            <figcaption className="border-l-2 border-gold pl-3 text-xs text-muted mt-2.5 leading-relaxed">
              {caption}
            </figcaption>
          )}
        </figure>
      )
    },
    callout: ({ value }: any) => {
      const styles: Record<string, string> = {
        info: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100',
        warning: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100',
        quote: 'bg-navy/5 dark:bg-white/5 border-navy/20 dark:border-gold/50 text-ink',
      }
      return <div className={`max-w-[68ch] border-l-4 p-4 my-6 rounded-r-lg text-[15px] leading-relaxed ${styles[value.type] ?? styles.info}`}>{value.text}</div>
    },
  },
  block: {
    h2: ({ children }: any) => <h2 className="max-w-[68ch] font-serif text-2xl font-bold text-ink mt-10 mb-4 border-b border-line pb-2">{children}</h2>,
    h3: ({ children }: any) => <h3 className="max-w-[68ch] font-serif text-xl font-bold text-ink mt-8 mb-3">{children}</h3>,
    blockquote: ({ children }: any) => <blockquote className="max-w-[68ch] border-l-4 border-gold pl-5 italic text-muted my-8 text-[19px] font-serif leading-[1.65]">{children}</blockquote>,
    normal: ({ children }: any) => <p className="max-w-[68ch] text-ink text-[18px] leading-[1.75] mb-6">{children}</p>,
  },
  marks: {
    link: ({ children, value }: any) => <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-2 hover:text-navy-dark dark:hover:text-gold">{children}</a>,
  },
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [{ data: article }, { data: latest }, { data: factCheck }] = await Promise.all([
    sanityFetch({ query: articleBySlugQuery, params: { slug } }),
    sanityFetch({ query: latestArticlesQuery }),
    sanityFetch({ query: featuredFactCheckQuery }),
  ])
  if (!article) notFound()
  const related = (latest as any[]).filter((a: any) => a._id !== article._id).slice(0, 4)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const articleUrl = `${siteUrl}/article/${article.slug.current}`
  // Breaking treatment expires 24 hours after publication
  const isStillBreaking =
    article.isBreaking &&
    article.publishedAt &&
    Date.now() - new Date(article.publishedAt).getTime() < 24 * 60 * 60 * 1000
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(newsArticleSchema(article, siteUrl)),
        }}
      />
      <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <article className="lg:col-span-2">
          <nav className="flex items-center gap-2 text-xs text-muted mb-4">
            <a href="/" className="hover:text-navy">Home</a>
            <span>/</span>
            {article.categories?.[0] && (
              <>
                <a href={`/category/${article.categories[0].slug.current}`} className="hover:text-navy">{article.categories[0].title}</a>
                <span>/</span>
              </>
            )}
            <span className="text-ink truncate max-w-xs">{article.title}</span>
          </nav>
          {article.isSponsored && (
            <div className="mb-4 rounded-lg border border-gold/50 bg-gold/10 px-3.5 py-2 text-xs text-ink flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold uppercase tracking-wider text-navy dark:text-gold">
                Partner Content
              </span>
              {article.sponsorName && (
                <>
                  <span>·</span>
                  <span>
                    Paid for by{' '}
                    {article.sponsorUrl ? (
                      <a
                        href={article.sponsorUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="font-bold underline"
                      >
                        {article.sponsorName}
                      </a>
                    ) : (
                      <strong>{article.sponsorName}</strong>
                    )}
                  </span>
                </>
              )}
            </div>
          )}
          {article.contentType === 'analysis' && (
            <div className="mb-4">
              <span className="inline-block bg-navy text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">
                News Analysis
              </span>
            </div>
          )}
          {isStillBreaking && (
            <div className="flex items-center gap-2 text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-100 dark:border-red-900 rounded-lg px-3 py-2.5 mb-4 text-sm font-semibold">
              <AlertTriangle size={16} />
              This is a developing story. We will update as more details emerge.
            </div>
          )}
          <h1 className="text-[1.75rem] sm:text-[2.15rem] md:text-[2.35rem] font-extrabold text-ink leading-[1.18] tracking-[-0.015em] mb-3.5">{article.title}</h1>
          {article.excerpt && <p className="max-w-[68ch] text-[1.1rem] text-ink/90 leading-[1.6] mb-6 font-normal border-l-4 border-navy pl-4">{article.excerpt}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-line mb-6">
            <div className="flex-1">
              {article.author?.name && (
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-sm text-muted">By</span>
                  <AuthorLink author={article.author} size="sm" showBadge />
                  <AuthorBadge author={article.author} />
                </div>
              )}
              {article.author?.role && <p className="text-xs text-muted">{article.author.role}</p>}
              <div className="flex items-center gap-3 text-xs text-muted mt-0.5 flex-wrap">
                {article.publishedAt && <time dateTime={article.publishedAt}>{format(new Date(article.publishedAt), "d MMMM yyyy, h:mm a")}</time>}
                {article.updatedAt && article.updatedAt !== article.publishedAt && (
                  <>
                    <span className="text-border">·</span>
                    <span>Updated {format(new Date(article.updatedAt), "d MMMM yyyy, h:mm a")}</span>
                  </>
                )}
                {article.readingTime && (
                  <>
                    <span className="text-border">·</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{article.readingTime} min read</span>
                  </>
                )}
                {article.sourcesUsed?.length > 0 && (
                  <>
                    <span className="text-border">·</span>
                    <span className="font-semibold text-navy">{article.sourcesUsed.length} Verified Sources</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BookmarkButton article={article} variant="icon" size="sm" />
              <span className="text-xs text-muted">Share:</span>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(articleUrl)}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded border border-line hover:bg-paper transition-colors text-muted hover:text-ink text-xs font-bold">X</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded border border-line hover:bg-paper transition-colors text-muted hover:text-ink text-xs font-bold">f</a>
              <a href={`https://wa.me/?text=${encodeURIComponent(article.title + ' ' + articleUrl)}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded border border-line hover:bg-paper transition-colors text-muted hover:text-ink text-xs font-bold">W</a>
            <CopyLinkButton url={articleUrl} /> 
            </div>
          </div>
          {article.mainImage && (() => {
            const leadCaption = getDisplayCaption(article.mainImage?.alt, article.title)
            return (
              <figure className="mb-8">
                <OptimizedImage
                  src={article.mainImage}
                  alt={article.mainImage?.alt ?? article.title}
                  width={1600}
                  height={900}
                  mode="editorial"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 860px"
                />
                {leadCaption && (
                  <figcaption className="border-l-2 border-gold pl-3 text-xs text-muted mt-2.5 leading-relaxed">
                    {leadCaption}
                  </figcaption>
                )}
              </figure>
            )
          })()}
          <div className="article-body font-prose">
            <PortableText value={article.body} components={ptComponents} />
          </div>
          {article.isSponsored && (
            <div className="mt-8 pt-6 border-t border-line">
              <p className="text-xs text-muted italic">
                <strong>Partner content disclosure:</strong> This piece was paid for by{' '}
                {article.sponsorName || 'our commercial partner'} and is published separately from The Platform&apos;s independent newsroom reporting.
              </p>
            </div>
          )}
          {article.contentType === 'analysis' && (
            <div className="mt-8 pt-6 border-t border-line">
              <p className="text-xs text-muted italic">
                This analysis is based on reporting from multiple online sources, official statements and publicly available data, reviewed by The Platform editorial team.
              </p>
            </div>
          )}
          {article.sourcesUsed?.length > 0 && (
            <section className="mt-8 pt-6 border-t border-line">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink mb-3">
                Sources &amp; References ({article.sourcesUsed.length})
              </h3>
              <ul className="space-y-2 text-xs">
                {article.sourcesUsed.map((source: any, idx: number) => (
                  <li key={idx} className="flex items-center gap-2 text-muted">
                    <ExternalLink size={12} className="text-navy shrink-0" />
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-navy font-medium hover:underline"
                      >
                        {source.name || source.url}
                      </a>
                    ) : (
                      <span className="text-ink font-medium">{source.name}</span>
                    )}
                    {source.type && (
                      <span className="px-2 py-0.5 rounded bg-paper border border-line text-[10px] uppercase tracking-wider">
                        {source.type}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <EditorNotes article={article} />
          {article.tags?.length > 0 && (
            <div className="mt-8 pt-6 border-t border-line">
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-3">Topics</p>
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag: string) => <TagBadge key={tag} tag={tag} />)}
              </div>
            </div>
          )}
          <NewsletterStrip variant="compact" />
          <div className="bg-paper border border-line rounded-lg p-4 mt-6 text-xs text-muted leading-relaxed">
            <strong className="text-ink">Editorial standards:</strong> The Platform is committed to accuracy, fairness and independence. If you spot an error in this report, please <a href="/about#corrections" className="text-navy underline">contact our corrections desk</a>.
          </div>
        </article>
        <aside className="space-y-8">
          <div className="sticky top-24 space-y-8">
            <TrustMeter article={article} variant="compact" />
            {article.linkedFactChecks && article.linkedFactChecks.length > 0 && (
              <div>
                <h3 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">Related Fact-Checks</h3>
                <div className="space-y-3">
                  {article.linkedFactChecks.map((check: any) => (
                    <FactCheckLink key={check._id} factCheck={check} variant="inline" />
                  ))}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">Related Stories</h3>
              <div className="space-y-5">
                {related.map((a: any) => <ArticleCard key={a._id} article={a} variant="horizontal" />)}
              </div>
            </div>
            {factCheck && <FactCheckCard check={factCheck} compact />}
            <AdSlot variant="rectangle" slotId="article-sidebar" />
          </div>
        </aside>
      </div>
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="text-lg font-extrabold text-ink border-b-2 border-ink pb-2 mb-6 inline-block">More from The Platform</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((a: any) => <ArticleCard key={a._id} article={a} />)}
        </div>
      </section>
      </div>
    </>
  )
}