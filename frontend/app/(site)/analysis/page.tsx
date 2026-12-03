import { client } from '@/lib/sanity/client'
import { analysisArticlesQuery } from '@/lib/sanity/queries'
import { ArticleCard } from '@/components/ArticleCard'
import { SectionMasthead } from '@/components/SectionMasthead'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import type { Metadata } from 'next'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'News Analysis | The Platform',
  description:
    'In-depth analysis of the biggest stories in Nigeria and beyond — context, synthesis and perspective from The Platform editorial team.',
  alternates: { canonical: '/analysis' },
}

export default async function AnalysisPage() {
  const articles = await client.fetch<any[]>(analysisArticlesQuery)
  const lead = articles[0]
  const rest = articles.slice(1)

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 pt-5 pb-10">
        <SectionMasthead
          eyebrow="Editorial Desk"
          title="News Analysis"
          description="Going beyond the headlines. Our editorial team synthesises reporting from official statements, primary filings, and public data to explain what the news means for Nigeria."
          activeSlug="analysis"
          countLabel={`${articles.length} ${articles.length === 1 ? 'analysis' : 'analyses'}`}
        />

        {lead && (
          <div className="mb-10 pb-10 border-b border-line flex flex-col lg:flex-row gap-6 items-start">
            <div className={`w-full ${rest.length > 0 ? 'lg:w-2/3 lg:border-r lg:border-line lg:pr-6' : 'max-w-4xl'}`}>
              <ArticleCard article={lead} variant="hero" />
            </div>
            {rest.slice(0, 4).length > 0 && (
              <div className="w-full lg:w-1/3 space-y-4">
                <h2 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">
                  Recent Analyses
                </h2>
                {rest.slice(0, 4).map((a: any) => (
                  <ArticleCard key={a._id} article={a} variant="top" />
                ))}
              </div>
            )}
          </div>
        )}

        {rest.slice(4).length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.slice(4).map((a: any) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        )}

        {articles.length === 0 && (
          <div className="py-20 text-center text-muted">
            <p className="text-lg font-semibold mb-2">Analysis pieces are coming soon.</p>
            <p className="text-sm">
              Check back shortly, or explore the <a href="/" className="text-navy underline">latest news</a>.
            </p>
          </div>
        )}
      </div>

      <NewsletterStrip variant="full" />
    </div>
  )
}
