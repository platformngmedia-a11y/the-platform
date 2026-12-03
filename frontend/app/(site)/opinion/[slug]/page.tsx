import { sanityFetch } from '@/lib/sanity/live'
import { opinionBySlugQuery, featuredOpinionsQuery } from '@/lib/sanity/queries'
import { PortableText } from '@portabletext/react'
import { urlForImage } from '@/lib/sanity/image'
import { OptimizedImage } from '@/components/OptimizedImage'
import { AuthorLink } from '@/components/AuthorLink'
import { AuthorBadge } from '@/components/AuthorBadge'
import { OpinionCard } from '@/components/OpinionCard'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { format } from 'date-fns'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { data: opinion } = await sanityFetch({ query: opinionBySlugQuery, params: { slug } })
  if (!opinion) return {}

  return {
    title: `${opinion.title} | Opinion`,
    description: opinion.excerpt || `Opinion column by ${opinion.author?.name || 'The Platform contributor'}`,
    alternates: {
      canonical: `/opinion/${slug}`,
    },
    openGraph: {
      title: opinion.title,
      description: opinion.excerpt,
      images: opinion.mainImage
        ? [urlForImage(opinion.mainImage).width(1200).height(630).fit('crop').auto('format').quality(85).url()]
        : [],
    },
  }
}

const ptComponents = {
  block: {
    h2: ({ children }: any) => <h2 className="max-w-[68ch] font-serif text-2xl font-bold text-ink mt-8 mb-3 border-b border-line pb-2">{children}</h2>,
    h3: ({ children }: any) => <h3 className="max-w-[68ch] font-serif text-xl font-bold text-ink mt-6 mb-2">{children}</h3>,
    blockquote: ({ children }: any) => <blockquote className="max-w-[68ch] border-l-4 border-gold pl-5 italic text-muted my-6 text-[19px] font-serif leading-[1.65]">{children}</blockquote>,
    normal: ({ children }: any) => <p className="max-w-[68ch] text-ink text-[18px] leading-[1.75] mb-6">{children}</p>,
  },
  marks: {
    link: ({ children, value }: any) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-2 hover:text-navy-dark dark:hover:text-gold">
        {children}
      </a>
    ),
  },
}

export default async function OpinionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [{ data: opinion }, { data: moreOpinions }] = await Promise.all([
    sanityFetch({ query: opinionBySlugQuery, params: { slug } }),
    sanityFetch({ query: featuredOpinionsQuery }),
  ])

  if (!opinion) notFound()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://theplatformng.com'
  const pageUrl = `${siteUrl}/opinion/${slug}`
  const related = (moreOpinions as any[]).filter((op: any) => op._id !== opinion._id).slice(0, 3)

  const opinionSchema = {
    '@context': 'https://schema.org',
    '@type': 'OpinionNewsArticle',
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    headline: opinion.title,
    description: opinion.excerpt,
    datePublished: opinion.publishedAt,
    author: opinion.author
      ? {
          '@type': 'Person',
          name: opinion.author.name,
          ...(opinion.author.slug?.current && { url: `${siteUrl}/author/${opinion.author.slug.current}` }),
        }
      : undefined,
    publisher: {
      '@type': 'NewsMediaOrganization',
      '@id': `${siteUrl}/#organization`,
      name: 'The Platform',
      url: siteUrl,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(opinionSchema) }}
      />
      <article className="max-w-4xl mx-auto px-4 py-10">
        <nav className="flex items-center gap-2 text-xs text-muted mb-6">
          <a href="/" className="hover:text-navy">Home</a>
          <span>/</span>
          <a href="/opinion" className="hover:text-navy">Opinion &amp; Analysis</a>
          <span>/</span>
          <span className="text-ink truncate max-w-xs">{opinion.title}</span>
        </nav>

        <div className="mb-3">
          <span className="inline-block bg-gold/20 text-ink text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded">
            Opinion
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-black text-ink leading-tight mb-4">
          {opinion.title}
        </h1>

        {opinion.excerpt && (
          <p className="text-lg text-muted leading-relaxed border-l-4 border-gold pl-4 mb-6">
            {opinion.excerpt}
          </p>
        )}

        {/* Author Byline */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-line mb-8">
          <div className="space-y-1">
            {opinion.author && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted">By</span>
                <AuthorLink author={opinion.author} size="sm" showBadge />
                <AuthorBadge author={opinion.author} />
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-muted">
              {opinion.author?.role && <span>{opinion.author.role}</span>}
              {opinion.author?.role && opinion.publishedAt && <span>•</span>}
              {opinion.publishedAt && (
                <time dateTime={opinion.publishedAt}>
                  {format(new Date(opinion.publishedAt), 'd MMMM yyyy')}
                </time>
              )}
            </div>
          </div>
          <CopyLinkButton url={pageUrl} />
        </div>

        {opinion.mainImage && (
          <figure className="mb-8">
            <OptimizedImage
              src={opinion.mainImage}
              alt={opinion.mainImage?.alt ?? opinion.title}
              width={1440}
              height={810}
              mode="editorial"
              priority
              sizes="(max-width: 768px) 100vw, 860px"
            />
          </figure>
        )}

        <div className="article-body font-prose">
          <PortableText value={opinion.body} components={ptComponents} />
        </div>

        <div className="bg-paper border border-line rounded-lg p-4 mt-8 text-xs text-muted leading-relaxed">
          <strong className="text-ink">Opinion disclaimer:</strong> The views expressed in this column are those of the author and do not necessarily reflect the editorial position of The Platform.
        </div>

        <NewsletterStrip variant="compact" />

        {related.length > 0 && (
          <section className="mt-12 pt-8 border-t border-line">
            <h2 className="text-lg font-extrabold text-ink border-b-2 border-ink pb-2 mb-6 inline-block">
              More Opinion &amp; Analysis
            </h2>
            <div className="space-y-2">
              {related.map((op: any) => (
                <OpinionCard key={op._id} opinion={op} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  )
}
