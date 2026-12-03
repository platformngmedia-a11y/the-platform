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
  const nonHeroLatest = latest.filter((a: any) => a._id !== heroArticle?._id)

  // BBC 3-column front-page triad: 2 left feature cards + 1 center hero + 4 right headline stories
  const leftSideStories = nonHeroLatest.slice(0, 2)
  const rightTopStories = nonHeroLatest.slice(2, 6)

  const shownAboveFold = new Set(
    [
      heroArticle?._id,
      ...leftSideStories.map((a: any) => a._id),
      ...rightTopStories.map((a: any) => a._id),
    ].filter(Boolean)
  )
  const remainingLatest = latest.filter((a: any) => !shownAboveFold.has(a._id))
  const moreNewsGrid = remainingLatest.slice(0, 8)

  const spotlightDesks = [
    { title: 'Politics', href: '/category/politics', items: spotlights?.politics ?? [] },
    { title: 'Economy', href: '/category/economy', items: spotlights?.economy ?? [] },
    { title: 'Nigeria', href: '/category/nigeria', items: spotlights?.nigeria ?? [] },
  ].filter((desk) => desk.items.length > 0)

  return (
    <div>
      <h1 className="sr-only">The Platform — Dependable. True. Engaging.</h1>

      {/* BAND 1: Classic BBC 3-Column Front Page Triad (25% | 50% | 25%) */}
      <section className="max-w-7xl mx-auto px-4 pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 25% — 2 Secondary Image Cards */}
          <div className="lg:col-span-3 order-2 lg:order-1 space-y-6 lg:border-r lg:border-line lg:pr-6">
            {leftSideStories.map((a: any) => (
              <div key={a._id} className="border-b border-line pb-5 last:border-0 last:pb-0">
                <ArticleCard article={a} />
              </div>
            ))}
          </div>

          {/* Center 50% — Main Lead Hero */}
          <div className="lg:col-span-6 order-1 lg:order-2 lg:border-r lg:border-line lg:pr-6">
            {heroArticle && <ArticleCard article={heroArticle} variant="hero" />}
          </div>

          {/* Right 25% — Top Headlines Stack */}
          <div className="lg:col-span-3 order-3 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-ink border-b-2 border-ink pb-2">
              Top Stories
            </h2>
            <div className="space-y-3.5">
              {rightTopStories.map((a: any, idx: number) => (
                <ArticleCard
                  key={a._id}
                  article={a}
                  variant={idx < 2 ? 'top' : 'minimal'}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Latest News (4-column BBC grid) */}
      {moreNewsGrid.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <div className="border-t-2 border-ink pt-3 mb-6 flex items-center justify-between">
            <h2 className="text-lg font-extrabold uppercase tracking-tight text-ink">
              More News
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {moreNewsGrid.map((a: any) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        </section>
      )}

      {/* BAND 3: BBC Dark Band — News Analysis & Editor's Picks */}
      {(analysis.length > 0 || editorsPicks.length > 0) && (
        <section
          className="bg-[#141414] text-white py-12"
          style={
            {
              '--color-ink': '#ffffff',
              '--color-muted': '#b5b5b5',
              '--color-line': '#2e2e2e',
              '--color-paper': '#1f1f1f',
            } as React.CSSProperties
          }
        >
          <div className="max-w-7xl mx-auto px-4 space-y-10">
            {analysis.length > 0 && (
              <div>
                <div className="border-t-2 border-white pt-3 mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-white">
                    News Analysis
                  </h2>
                  <a
                    href="/analysis"
                    className="text-xs font-bold text-white hover:underline"
                  >
                    See all &rsaquo;
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {analysis.slice(0, 3).map((a: any) => (
                    <ArticleCard key={a._id} article={a} />
                  ))}
                </div>
              </div>
            )}

            {editorsPicks.length > 0 && (
              <div>
                <div className="border-t border-[#2e2e2e] pt-5 mb-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-gold">
                    Editor&apos;s Picks
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {editorsPicks.slice(0, 4).map((a: any) => (
                    <ArticleCard key={a._id} article={a} variant="editors" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BAND 4: Fact Check, Opinion & Category Spotlights */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-3 space-y-12">
            {factCheck && (
              <div>
                <div className="border-t-2 border-ink pt-3 mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-ink">
                    Fact Check
                  </h2>
                  <a href="/fact-check" className="text-xs font-bold text-ink hover:underline">
                    See all &rsaquo;
                  </a>
                </div>
                <FactCheckCard check={factCheck} />
              </div>
            )}

            {spotlightDesks.map((desk) => (
              <div key={desk.href}>
                <div className="border-t-2 border-ink pt-3 mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-ink">
                    {desk.title}
                  </h2>
                  <a
                    href={desk.href}
                    className="text-xs font-bold text-ink hover:underline"
                  >
                    See all &rsaquo;
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {desk.items.map((a: any) => (
                    <ArticleCard key={`${desk.title}-${a._id}`} article={a} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <aside className="space-y-8">
            <div className="sticky top-24 space-y-8">
              {opinions.length > 0 && (
                <div>
                  <div className="border-t-2 border-ink pt-3 mb-4 flex items-center justify-between">
                    <h3 className="text-base font-extrabold uppercase tracking-tight text-ink">
                      Opinion
                    </h3>
                    <a href="/opinion" className="text-xs font-bold text-ink hover:underline">
                      See all &rsaquo;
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
                className="block border border-line bg-paper p-5 text-center hover:border-ink transition-colors"
              >
                <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
                  Partner With Us
                </span>
                <p className="text-sm font-bold text-ink mt-1">Advertise on The Platform</p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Reach an engaged, mobile-first Nigerian audience alongside trusted journalism.
                </p>
                <span className="inline-block mt-3 text-xs font-bold text-navy underline">
                  Explore Ad Packages &rsaquo;
                </span>
              </a>
            </div>
          </aside>
        </div>
      </section>

      <NewsletterStrip variant="full" />
    </div>
  )
}
