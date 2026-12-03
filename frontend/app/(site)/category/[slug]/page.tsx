import { client } from '@/lib/sanity/client'
import { articlesByCategoryQuery, allCategoriesQuery } from '@/lib/sanity/queries'
import { ArticleCard } from '@/components/ArticleCard'
import { SectionMasthead } from '@/components/SectionMasthead'
import { CategoryFilterClient } from '@/components/CategoryFilterClient'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const revalidate = 120

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cats = await client.fetch(allCategoriesQuery)
  const cat = cats.find((c: any) => c.slug.current === slug)
  return {
    title: cat?.title ?? 'Category',
    description: cat?.description,
    alternates: { canonical: `/category/${slug}` },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [articles, categories] = await Promise.all([
    client.fetch(articlesByCategoryQuery, { slug }),
    client.fetch(allCategoriesQuery),
  ])
  const category = categories.find((c: any) => c.slug.current === slug)
  if (!category) notFound()

  const heroArticle = articles[0]
  const topSectionArticles = articles.slice(1, 5)
  const otherArticles = articles.slice(5)

  const extraSections = (categories ?? [])
    .filter((c: any) => c?.slug?.current && c?.title)
    .map((c: any) => ({
      label: c.title,
      href: `/category/${c.slug.current}`,
      slug: c.slug.current,
    }))

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 pt-5 pb-10">
        <SectionMasthead
          eyebrow="News Section"
          title={category.title}
          description={category.description}
          activeSlug={slug}
          countLabel={`${articles.length} ${articles.length === 1 ? 'story' : 'stories'}`}
          extraSections={extraSections}
        />

        {heroArticle && (
          <div className="mb-10 pb-10 border-b border-line flex flex-col lg:flex-row gap-6 items-start">
            <div className={`w-full ${topSectionArticles.length > 0 ? 'lg:w-2/3 lg:border-r lg:border-line lg:pr-6' : 'max-w-4xl'}`}>
              <ArticleCard article={heroArticle} variant="hero" />
            </div>
            {topSectionArticles.length > 0 && (
              <div className="w-full lg:w-1/3 space-y-4">
                <h2 className="text-base font-extrabold text-ink border-b-2 border-ink pb-2 mb-4">
                  Latest in {category.title}
                </h2>
                {topSectionArticles.map((a: any) => (
                  <ArticleCard key={a._id} article={a} variant="top" />
                ))}
              </div>
            )}
          </div>
        )}

        {otherArticles.length > 0 && (
          <section className="pt-2">
            <div className="border-t-2 border-ink pt-3 mb-6">
              <h2 className="text-base font-extrabold uppercase tracking-tight text-ink">
                More from {category.title}
              </h2>
            </div>
            <CategoryFilterClient articles={otherArticles} categorySlug={slug} />
          </section>
        )}

        {articles.length === 0 && (
          <p className="text-center text-muted py-24">No stories in this section yet. Check back soon.</p>
        )}
      </div>

      <NewsletterStrip variant="full" />
    </div>
  )
}
