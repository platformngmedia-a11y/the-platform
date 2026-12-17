import type { MetadataRoute } from 'next'
import { groq } from 'next-sanity'
import { client } from '@/lib/sanity/client'

export const revalidate = 300

const sitemapQuery = groq`{
  "articles": *[_type == "article" && defined(slug.current)] | order(publishedAt desc)[0...1000] {
    "slug": slug.current,
    publishedAt,
    updatedAt
  },
  "factChecks": *[_type == "factCheck" && defined(slug.current)] | order(publishedAt desc)[0...300] {
    "slug": slug.current,
    publishedAt
  },
  "opinions": *[_type == "opinion" && defined(slug.current)] | order(publishedAt desc)[0...300] {
    "slug": slug.current,
    publishedAt
  },
  "categories": *[_type == "category" && defined(slug.current)] {
    "slug": slug.current
  },
  "authors": *[_type == "author" && defined(slug.current)] {
    "slug": slug.current
  }
}`

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://theplatformng.com'

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'hourly', priority: 1.0 },
    { url: `${siteUrl}/analysis`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/fact-check`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/opinion`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/newsletter`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/advertise`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/media-kit`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/privacy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/cookies`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ]

  try {
    const data = await client.fetch<any>(sitemapQuery)

    const articleRoutes: MetadataRoute.Sitemap = (data.articles ?? []).map((a: any) => ({
      url: `${siteUrl}/article/${a.slug}`,
      lastModified: new Date(a.updatedAt || a.publishedAt || Date.now()),
      changeFrequency: 'daily',
      priority: 0.8,
    }))

    const factCheckRoutes: MetadataRoute.Sitemap = (data.factChecks ?? []).map((f: any) => ({
      url: `${siteUrl}/fact-check/${f.slug}`,
      lastModified: new Date(f.publishedAt || Date.now()),
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

    const opinionRoutes: MetadataRoute.Sitemap = (data.opinions ?? []).map((o: any) => ({
      url: `${siteUrl}/opinion/${o.slug}`,
      lastModified: new Date(o.publishedAt || Date.now()),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))

    const categoryRoutes: MetadataRoute.Sitemap = (data.categories ?? []).map((c: any) => ({
      url: `${siteUrl}/category/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.8,
    }))

    const authorRoutes: MetadataRoute.Sitemap = (data.authors ?? []).map((au: any) => ({
      url: `${siteUrl}/author/${au.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    }))

    return [
      ...staticRoutes,
      ...categoryRoutes,
      ...articleRoutes,
      ...factCheckRoutes,
      ...opinionRoutes,
      ...authorRoutes,
    ]
  } catch {
    return staticRoutes
  }
}
