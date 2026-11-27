import { groq } from 'next-sanity'
import { client } from '@/lib/sanity/client'

export const revalidate = 300

const recentNewsQuery = groq`
  *[_type == "article" && defined(slug.current) && dateTime(publishedAt) > dateTime(now()) - 60*60*48]
  | order(publishedAt desc)[0...100] {
    title,
    "slug": slug.current,
    publishedAt,
    tags
  }
`

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://theplatformng.com'
  const articles = await client.fetch<any[]>(recentNewsQuery).catch(() => [])

  const itemsXml = articles
    .map((a) => {
      const keywords = Array.isArray(a.tags) && a.tags.length > 0
        ? `<news:keywords>${escapeXml(a.tags.join(', '))}</news:keywords>`
        : ''

      return `  <url>
    <loc>${escapeXml(`${siteUrl}/article/${a.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>The Platform</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${new Date(a.publishedAt).toISOString()}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
      ${keywords}
    </news:news>
  </url>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${itemsXml}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
