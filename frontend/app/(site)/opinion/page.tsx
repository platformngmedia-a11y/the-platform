import { client } from '@/lib/sanity/client'
import { featuredOpinionsQuery } from '@/lib/sanity/queries'
import { OpinionCard } from '@/components/OpinionCard'
import { SectionMasthead } from '@/components/SectionMasthead'
import { OptimizedImage } from '@/components/OptimizedImage'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { formatDistanceToNow } from 'date-fns'
import type { Metadata } from 'next'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Opinion & Analysis',
  description: 'Informed perspectives and analysis from leading Nigerian voices on politics, economy, society and culture.',
  alternates: { canonical: '/opinion' },
}

export default async function OpinionPage() {
  const opinions = await client.fetch<any[]>(featuredOpinionsQuery)
  const leadOpinion = opinions[0]
  const otherOpinions = opinions.slice(1)

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 pt-5 pb-10">
        <SectionMasthead
          eyebrow="Voices & Columns"
          title="Opinion & Analysis"
          description="Informed perspectives from Nigeria's leading thinkers, journalists, and public intellectuals."
          activeSlug="opinion"
          countLabel={`${opinions.length} ${opinions.length === 1 ? 'column' : 'columns'}`}
        />

        {leadOpinion && (
          <a
            href={`/opinion/${leadOpinion.slug.current}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-10 mb-10 border-b border-line"
          >
            {leadOpinion.mainImage && (
              <div className="lg:col-span-6 aspect-video overflow-hidden rounded-sm bg-paper">
                <OptimizedImage
                  src={leadOpinion.mainImage}
                  alt={leadOpinion.mainImage?.alt ?? leadOpinion.title}
                  width={1200}
                  height={675}
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
            )}
            <div className={leadOpinion.mainImage ? 'lg:col-span-6 space-y-3' : 'lg:col-span-12 max-w-3xl space-y-3'}>
              <span className="inline-block bg-gold/20 text-ink text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                Featured Column
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-black text-ink leading-tight group-hover:text-navy transition-colors">
                {leadOpinion.title}
              </h2>
              {leadOpinion.excerpt && (
                <p className="text-muted text-base leading-relaxed line-clamp-3">
                  {leadOpinion.excerpt}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs text-muted pt-1">
                {leadOpinion.author?.name && (
                  <span className="font-bold text-ink">{leadOpinion.author.name}</span>
                )}
                {leadOpinion.author?.role && <span>• {leadOpinion.author.role}</span>}
                {leadOpinion.publishedAt && (
                  <span>
                    • {formatDistanceToNow(new Date(leadOpinion.publishedAt), { addSuffix: true })}
                  </span>
                )}
              </div>
            </div>
          </a>
        )}

        {otherOpinions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {otherOpinions.map((op: any) => (
              <OpinionCard key={op._id} opinion={op} showExcerpt />
            ))}
          </div>
        )}

        {opinions.length === 0 && (
          <p className="text-center text-muted py-24">No opinion pieces published yet.</p>
        )}
      </div>

      <NewsletterStrip variant="full" />
    </div>
  )
}
