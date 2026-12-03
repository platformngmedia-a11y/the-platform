import { sanityFetch } from '@/lib/sanity/live'
import { factCheckBySlugQuery, allFactChecksQuery } from '@/lib/sanity/queries'
import { PortableText } from '@portabletext/react'
import { OptimizedImage } from '@/components/OptimizedImage'
import { AuthorLink } from '@/components/AuthorLink'
import { AuthorBadge } from '@/components/AuthorBadge'
import { FactCheckCard } from '@/components/FactCheckCard'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { claimReviewSchema } from '@/lib/schema'
import { format } from 'date-fns'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CheckCircle, XCircle, AlertTriangle, HelpCircle, MinusCircle, ExternalLink } from 'lucide-react'

const verdictStyles: Record<string, { label: string; Icon: any; bg: string; text: string; border: string }> = {
  true:         { label: 'True',         Icon: CheckCircle,   bg: 'bg-green-50',  text: 'text-green-800',  border: 'border-green-200' },
  'partly-true':{ label: 'Partly True',  Icon: MinusCircle,   bg: 'bg-amber-50',  text: 'text-amber-800',  border: 'border-amber-200' },
  false:        { label: 'False',        Icon: XCircle,       bg: 'bg-red-50',    text: 'text-red-800',    border: 'border-red-200' },
  misleading:   { label: 'Misleading',   Icon: AlertTriangle, bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200' },
  unverifiable: { label: 'Unverifiable', Icon: HelpCircle,    bg: 'bg-gray-50',   text: 'text-gray-700',   border: 'border-gray-200' },
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { data: check } = await sanityFetch({ query: factCheckBySlugQuery, params: { slug } })
  if (!check) return {}

  const verdictLabel = verdictStyles[check.verdict]?.label ?? 'Fact Check'
  return {
    title: `Fact Check (${verdictLabel}): ${check.claim}`,
    description: check.summary || `Verification of claim by ${check.claimant || 'public figure'}: ${check.claim}`,
    alternates: {
      canonical: `/fact-check/${slug}`,
    },
  }
}

const ptComponents = {
  types: {
    image: ({ value }: any) => (
      <figure className="my-8">
        <OptimizedImage
          src={value}
          alt={value.alt || ''}
          width={1440}
          height={810}
          mode="editorial"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 800px"
        />
      </figure>
    ),
  },
  block: {
    h2: ({ children }: any) => <h2 className="max-w-[68ch] font-serif text-2xl font-bold text-ink mt-8 mb-3 border-b border-line pb-2">{children}</h2>,
    h3: ({ children }: any) => <h3 className="max-w-[68ch] font-serif text-xl font-bold text-ink mt-6 mb-2">{children}</h3>,
    blockquote: ({ children }: any) => <blockquote className="max-w-[68ch] border-l-4 border-gold pl-5 italic text-muted my-6 text-[19px] font-serif leading-[1.65]">{children}</blockquote>,
    normal: ({ children }: any) => <p className="max-w-[68ch] text-ink text-[18px] leading-[1.75] mb-5">{children}</p>,
  },
  marks: {
    link: ({ children, value }: any) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-2 hover:text-navy-dark dark:hover:text-gold">
        {children}
      </a>
    ),
  },
}

export default async function FactCheckDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [{ data: check }, { data: allChecks }] = await Promise.all([
    sanityFetch({ query: factCheckBySlugQuery, params: { slug } }),
    sanityFetch({ query: allFactChecksQuery }),
  ])

  if (!check) notFound()

  const style = verdictStyles[check.verdict] ?? verdictStyles.unverifiable
  const { Icon } = style
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://theplatformng.com'
  const pageUrl = `${siteUrl}/fact-check/${slug}`
  const otherChecks = (allChecks as any[]).filter((c: any) => c._id !== check._id).slice(0, 3)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(claimReviewSchema(check, siteUrl)),
        }}
      />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <nav className="flex items-center gap-2 text-xs text-muted mb-6">
          <a href="/" className="hover:text-navy">Home</a>
          <span>/</span>
          <a href="/fact-check" className="hover:text-navy">Fact Check</a>
          <span>/</span>
          <span className="text-ink truncate max-w-xs">{check.claim}</span>
        </nav>

        {/* Verdict Banner */}
        <div className={`rounded-xl border-2 p-6 mb-8 ${style.bg} ${style.border}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-[11px] font-black uppercase tracking-widest text-navy/70">
              The Platform Fact Check
            </span>
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border bg-white/80 font-extrabold text-sm ${style.text} ${style.border}`}>
              <Icon size={18} />
              <span>Verdict: {style.label}</span>
            </div>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-black text-ink leading-snug mb-3">
            &ldquo;{check.claim}&rdquo;
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            {check.claimant && <span><strong>Claimant:</strong> {check.claimant}</span>}
            {check.claimedOn && <span><strong>Claimed on:</strong> {format(new Date(check.claimedOn), 'd MMMM yyyy')}</span>}
            {check.publishedAt && <span><strong>Verified:</strong> {format(new Date(check.publishedAt), 'd MMMM yyyy')}</span>}
          </div>
        </div>

        {/* Fact-checker Byline */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-line mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted">Investigated by</span>
            {check.checkedBy ? (
              <>
                <AuthorLink author={check.checkedBy} size="sm" showBadge />
                <AuthorBadge author={check.checkedBy} />
              </>
            ) : (
              <span className="text-sm font-bold text-ink">The Platform Fact-Check Desk</span>
            )}
          </div>
          <CopyLinkButton url={pageUrl} />
        </div>

        {/* Summary */}
        {check.summary && (
          <div className="bg-paper border-l-4 border-navy p-5 rounded-r-lg mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-navy mb-1">Verdict Summary</p>
            <p className="text-base text-ink leading-relaxed font-medium">{check.summary}</p>
          </div>
        )}

        {/* Full Investigation Body */}
        {check.body && (
          <div className="article-body font-prose mb-10">
            <PortableText value={check.body} components={ptComponents} />
          </div>
        )}

        {/* Primary Sources */}
        {check.sources && check.sources.length > 0 && (
          <section className="rounded-xl border border-line bg-paper p-6 mb-10">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink mb-3">
              Sources &amp; Primary Evidence ({check.sources.length})
            </h2>
            <ul className="space-y-2 text-xs">
              {check.sources.map((src: string, idx: number) => (
                <li key={idx} className="flex items-center gap-2">
                  <ExternalLink size={13} className="text-navy shrink-0" />
                  <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-navy hover:underline break-all"
                  >
                    {src}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <NewsletterStrip variant="compact" />

        {/* More Fact Checks */}
        {otherChecks.length > 0 && (
          <section className="mt-12 pt-8 border-t border-line">
            <h2 className="text-lg font-extrabold text-ink border-b-2 border-ink pb-2 mb-6 inline-block">
              Recent Fact Checks
            </h2>
            <div className="space-y-4">
              {otherChecks.map((c: any) => (
                <FactCheckCard key={c._id} check={c} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
