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

  const heroArticle = featured ?? latest[0] ?? null
  const topStories = latest.filter((a: any) => a._id !== heroArticle?._id).slice(0, 5)

  const shownAboveFold = new Set(
    [heroArticle?._id, ...topStories.map((a: any) => a._id)].filter(Boolean)
  )
  const remainingLatest = latest.filter((a: any) => !shownAboveFold.has(a._id))
  const primaryLatest = remainingLatest.slice(0, 6)
  const moreHeadlines = remainingLatest.slice(6, 12)

  const spotlightDesks = [
    {
      title: 'Politics',
      href: '/category/politics',
      accent: 'border-blue-600',
      badge: 'bg-blue-600',
      items: spotlights?.politics ?? [],
    },
    {
      title: 'Economy',
      href: '/category/economy',
      accent: 'border-amber-500',
      badge: 'bg-amber-500',
      items: spotlights?.economy ?? [],
    },
    {
      title: 'Nigeria',
      href: '/category/nigeria',
      accent: 'border-emerald-600',
      badge: 'bg-emerald-600',
      items: spotlights?.nigeria ?? [],
    },
  ].filter((desk) => desk.items.length > 0)

  return (
    <div>
      <h1 className="sr-only">The Platform — Dependable. True. Engaging.</h1>

      {/* Hero + Ranked Top Stories Band */}
      <section className="bg-gradient-to-b from-paper/80 to-transparent border-b border-line">
        <div className="max-w-7xl mx-auto px-4 pt-6 pb-8">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="w-full lg:w-2/3 lg:border-r lg:border-line lg:pr-8">
              {heroArticle && <ArticleCard article={heroArticle} variant="hero" />}
            </div>

            <div className="w-full lg:w-1/3">
              <div className="flex items-center justify-between border-b-2 border-navy pb-2.5 mb-4">
                <h2 className="text-base font-extrabold text-ink tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-gold" />
                  Top Stories
                </h2>
                <span className="text-xs font-semibold text-muted">Most Recent</span>
              </div>
              <div className="space-y-4">
                {topStories.map((a: any, idx: number) => (
                  <ArticleCard key={a._id} article={a} variant="top" rank={idx + 1} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Grid + Sticky Sidebar */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-3 space-y-12">
            {/* Latest News */}
            {primaryLatest.length > 0 && (
              <div>
                <div className="flex items-center justify-between border-b-2 border-ink pb-2.5 mb-6">
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-ink">Latest News</h2>
                  <span className="text-xs font-semibold text-muted">Verified Updates</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {primaryLatest.map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}

            {/* News Analysis Showcase Band */}
            {analysis.length > 0 && (
              <div className="rounded-2xl border border-line bg-paper/70 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b-2 border-navy pb-2.5 mb-6">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
                      Deep Context
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-black text-ink mt-0.5">
                      News Analysis
                    </h2>
                  </div>
                  <a
                    href="/analysis"
                    className="px-3 py-1.5 rounded-full bg-white dark:bg-neutral-950 border border-line text-xs text-navy font-bold hover:border-navy transition-colors"
                  >
                    View all →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {analysis.slice(0, 3).map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}

            {/* Featured Fact Check */}
            {factCheck && (
              <div>
                <div className="flex items-center justify-between border-b-2 border-ink pb-2.5 mb-5">
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-ink">Fact Check</h2>
                  <a href="/fact-check" className="text-xs text-navy font-bold hover:underline">
                    All fact-checks →
                  </a>
                </div>
                <FactCheckCard check={factCheck} />
              </div>
            )}

            {/* Category Spotlights */}
            {spotlightDesks.map((desk) => (
              <div key={desk.href}>
                <div className={`flex items-center justify-between border-b-2 ${desk.accent} pb-2.5 mb-6`}>
                  <h2 className="font-serif text-xl font-black text-ink flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-sm ${desk.badge}`} />
                    {desk.title}
                  </h2>
                  <a
                    href={desk.href}
                    className="px-3 py-1 rounded-full bg-paper border border-line text-xs text-navy font-bold hover:border-navy transition-colors"
                  >
                    More in {desk.title} →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {desk.items.map((a: any) => (
                    <ArticleCard key={`${desk.title}-${a._id}`} article={a} />
                  ))}
                </div>
              </div>
            ))}

            {/* More Headlines */}
            {moreHeadlines.length > 0 && (
              <div>
                <h2 className="font-serif text-xl font-black text-ink border-b-2 border-ink pb-2.5 mb-6">
                  More Headlines
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
                <div className="rounded-2xl border border-line bg-paper/50 p-5">
                  <div className="flex items-center justify-between border-b-2 border-ink pb-2 mb-4">
                    <h3 className="text-base font-extrabold text-ink">Opinion &amp; Columns</h3>
                    <a href="/opinion" className="text-xs text-navy font-bold hover:underline">
                      All →
                    </a>
                  </div>
                  <div className="space-y-1">
                    {opinions.slice(0, 4).map((op: any) => (
                      <OpinionCard key={op._id} opinion={op} />
                    ))}
                  </div>
                </div>
              )}

              <NewsletterStrip variant="inline" />

              <a
                href="/advertise"
                className="block rounded-2xl border border-line bg-gradient-to-br from-navy/5 to-gold/10 dark:from-navy/30 dark:to-gold/10 p-6 text-center hover:border-navy/40 transition-colors"
              >
                <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
                  Partner With Us
                </span>
                <p className="text-sm font-bold text-ink mt-1.5">Advertise on The Platform</p>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  Reach an engaged, mobile-first Nigerian audience alongside trusted journalism.
                </p>
                <span className="inline-block mt-3 px-4 py-1.5 rounded-lg bg-navy text-white text-xs font-bold">
                  Explore Ad Packages →
                </span>
              </a>

              {editorsPicks.length > 0 && (
                <div className="rounded-2xl border border-line bg-white dark:bg-neutral-950 p-5">
                  <h3 className="text-base font-extrabold text-ink border-b-2 border-gold pb-2 mb-4">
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
