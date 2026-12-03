import { client } from '@/lib/sanity/client'
import {
  featuredArticleQuery,
  latestArticlesQuery,
  featuredFactCheckQuery,
  featuredOpinionsQuery,
  editorsPicksQuery,
  analysisArticlesQuery,
  homeSpotlightsQuery,
} from '@/lib/sanity/queries'
import { ArticleCard } from '@/components/ArticleCard'
import { FactCheckCard } from '@/components/FactCheckCard'
import { OpinionCard } from '@/components/OpinionCard'
import { NewsletterStrip } from '@/components/NewsletterStrip'

export const revalidate = 60

export default async function HomePage() {
  const [featured, latest, factCheck, opinions, editorsPicks, analysis, spotlights] =
    await Promise.all([
      client.fetch<any>(featuredArticleQuery),
      client.fetch<any[]>(latestArticlesQuery),
      client.fetch<any>(featuredFactCheckQuery),
      client.fetch<any[]>(featuredOpinionsQuery),
      client.fetch<any[]>(editorsPicksQuery),
      client.fetch<any[]>(analysisArticlesQuery),
      client.fetch<{ politics?: any[]; economy?: any[]; nigeria?: any[] }>(homeSpotlightsQuery).catch(
        () => ({ politics: [], economy: [], nigeria: [] })
      ),
    ])

  // Fallback to newest article if no article is marked isFeatured in Sanity
  const heroArticle = featured ?? latest[0] ?? null
  const topStories = latest.filter((a: any) => a._id !== heroArticle?._id).slice(0, 5)

  // Strictly deduplicate so zero stories are skipped or repeated across hero/top/latest
  const shownAboveFold = new Set(
    [heroArticle?._id, ...topStories.map((a: any) => a._id)].filter(Boolean)
  )
  const remainingLatest = latest.filter((a: any) => !shownAboveFold.has(a._id))
  const primaryLatest = remainingLatest.slice(0, 6)
  const moreHeadlines = remainingLatest.slice(6, 12)

  const spotlightDesks = [
    { title: 'Politics', href: '/category/politics', items: spotlights?.politics ?? [] },
    { title: 'Economy', href: '/category/economy', items: spotlights?.economy ?? [] },
    { title: 'Nigeria', href: '/category/nigeria', items: spotlights?.nigeria ?? [] },
  ].filter((desk) => desk.items.length > 0)

  return (
    <div>
      <h1 className="sr-only">The Platform — Dependable. True. Engaging.</h1>

      {/* Hero + 5 Top Stories — BBC-style */}
      <section className="max-w-7xl mx-auto px-4 pt-6 pb-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="w-full lg:w-2/3 lg:border-r lg:border-line lg:pr-6">
            {heroArticle && <ArticleCard article={heroArticle} variant="hero" />}
          </div>
          <div className="w-full lg:w-1/3 lg:pl-1">
            <h2 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">
              Top Stories
            </h2>
            <div className="space-y-4">
              {topStories.map((a: any) => (
                <ArticleCard key={a._id} article={a} variant="top" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <hr className="border-line" />

      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-3 space-y-12">
            {/* Latest News (6 balanced cards) */}
            {primaryLatest.length > 0 && (
              <div>
                <h2 className="text-lg font-extrabold text-ink border-b-2 border-ink pb-2 mb-6">
                  Latest News
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {primaryLatest.map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}

            {/* News Analysis */}
            {analysis.length > 0 && (
              <div>
                <div className="flex items-center justify-between border-b-2 border-navy pb-2 mb-6">
                  <h2 className="text-lg font-extrabold text-ink">News Analysis</h2>
                  <a href="/analysis" className="text-xs text-navy font-semibold hover:underline">
                    View all analysis →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {analysis.slice(0, 3).map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}

            {/* Featured Fact Check */}
            {factCheck && (
              <div>
                <div className="flex items-center justify-between border-b-2 border-ink pb-2 mb-4">
                  <h2 className="text-base font-extrabold text-ink">Fact Check</h2>
                  <a href="/fact-check" className="text-xs text-navy font-semibold hover:underline">
                    All fact-checks →
                  </a>
                </div>
                <FactCheckCard check={factCheck} />
              </div>
            )}

            {/* Category Spotlights (Politics / Economy / Nigeria) */}
            {spotlightDesks.map((desk) => (
              <div key={desk.href}>
                <div className="flex items-center justify-between border-b-2 border-line pb-2 mb-6">
                  <h2 className="text-lg font-extrabold text-ink">{desk.title}</h2>
                  <a href={desk.href} className="text-xs text-navy font-semibold hover:underline">
                    More in {desk.title} →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {desk.items.map((a: any) => (
                    <ArticleCard key={`${desk.title}-${a._id}`} article={a} />
                  ))}
                </div>
              </div>
            ))}

            {/* More Headlines */}
            {moreHeadlines.length > 0 && (
              <div>
                <h2 className="text-lg font-extrabold text-ink border-b-2 border-ink pb-2 mb-6">
                  More Headlines
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {moreHeadlines.map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-8">
            <div className="sticky top-24 space-y-8">
              {opinions.length > 0 && (
                <div>
                  <h3 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">
                    Opinion &amp; Analysis
                  </h3>
                  <div className="space-y-1">
                    {opinions.slice(0, 4).map((op: any) => (
                      <OpinionCard key={op._id} opinion={op} />
                    ))}
                  </div>
                  <a href="/opinion" className="text-xs text-navy font-semibold hover:underline mt-3 inline-block">
                    View all opinion →
                  </a>
                </div>
              )}

              <NewsletterStrip variant="inline" />

              <a
                href="/advertise"
                className="block rounded-xl border border-line bg-navy/5 dark:bg-white/5 p-6 text-center hover:bg-navy/10 dark:hover:bg-white/10 transition-colors"
              >
                <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
                  Partner With Us
                </span>
                <p className="text-sm font-bold text-ink mt-1">Advertise on The Platform</p>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  Reach an engaged, mobile-first Nigerian audience alongside trusted journalism.
                </p>
                <span className="inline-block mt-3 text-xs font-bold text-navy underline">
                  Explore Ad Packages →
                </span>
              </a>

              {editorsPicks.length > 0 && (
                <div>
                  <h3 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">
                    Editor&apos;s Picks
                  </h3>
                  <div className="space-y-4">
                    {editorsPicks.map((a: any) => (
                      <ArticleCard key={a._id} article={a} variant="editors" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      <NewsletterStrip variant="full" />
    </div>
  )
}
