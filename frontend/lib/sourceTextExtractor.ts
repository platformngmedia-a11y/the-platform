import * as cheerio from 'cheerio'

export interface ExtractedSourceText {
  text: string
  title?: string
  fetched: boolean
  charCount: number
}

export interface EditorialBlock {
  style: 'normal' | 'h3' | 'blockquote' | 'callout'
  text: string
  calloutType?: 'info' | 'warning' | 'quote'
}

/**
 * Fetches and extracts clean body text from a lead's sourceUrl so the article
 * generator writes from real reporting instead of guessing from a 10-word headline.
 */
export async function extractSourceArticleText(
  sourceUrl?: string,
  maxChars = 6000
): Promise<ExtractedSourceText> {
  if (!sourceUrl || !sourceUrl.startsWith('http')) {
    return { text: '', fetched: false, charCount: 0 }
  }

  try {
    const res = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'ThePlatform-NewsBot/1.0 (+https://theplatformng.com)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(10000),
    })

    if (!res.ok) {
      return { text: '', fetched: false, charCount: 0 }
    }

    const contentType = res.headers.get('content-type') || ''
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return { text: '', fetched: false, charCount: 0 }
    }

    const html = await res.text()
    const $ = cheerio.load(html)

    const title =
      $('meta[property="og:title"]').attr('content')?.trim() ||
      $('h1').first().text().trim() ||
      $('title').text().trim() ||
      undefined

    // Strip boilerplate chrome before extracting prose
    $(
      'script, style, noscript, iframe, svg, nav, header, footer, aside, form, .advertisement, .ads, .related-posts, .share-buttons, .comments'
    ).remove()

    const containerSelectors = [
      'article',
      '[itemprop="articleBody"]',
      '.entry-content',
      '.post-content',
      '.article-body',
      '.story-body',
      'main',
    ]

    let paragraphs: string[] = []
    for (const selector of containerSelectors) {
      const container = $(selector).first()
      if (container.length > 0) {
        paragraphs = container
          .find('p')
          .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim())
          .get()
          .filter((p) => p.length >= 40)
        if (paragraphs.length >= 2) break
      }
    }

    if (paragraphs.length < 2) {
      paragraphs = $('p')
        .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim())
        .get()
        .filter((p) => p.length >= 45)
    }

    const joined = paragraphs.join('\n\n').slice(0, maxChars).trim()

    return {
      text: joined,
      title,
      fetched: joined.length >= 160,
      charCount: joined.length,
    }
  } catch {
    return { text: '', fetched: false, charCount: 0 }
  }
}

export function slugifyText(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

export function extractJsonObject<T>(raw: string): T {
  const match = raw.match(/\{[\s\S]*\}/)
  if (!match) {
    throw new Error('Model did not return valid JSON')
  }
  return JSON.parse(match[0]) as T
}

export function toSanityPortableText(blocks: EditorialBlock[]) {
  return blocks
    .filter((b) => b && typeof b.text === 'string' && b.text.trim().length > 0)
    .map((b, i) => {
      const keySuffix = `${i}-${Math.random().toString(36).slice(2, 7)}`

      if (b.style === 'callout') {
        return {
          _type: 'callout',
          _key: `callout-${keySuffix}`,
          type: b.calloutType ?? 'info',
          text: b.text.trim(),
        }
      }

      const style = b.style === 'h3' || b.style === 'blockquote' ? b.style : 'normal'
      return {
        _type: 'block',
        _key: `block-${keySuffix}`,
        style,
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: `span-${keySuffix}`,
            text: b.text.trim(),
            marks: [],
          },
        ],
      }
    })
}

/**
 * Flags overly dense paragraphs (>85 words) so human editors know what to tighten.
 */
export function checkReadabilityFlags(blocks: EditorialBlock[]): string[] {
  const flags: string[] = []
  const longParas = blocks.filter(
    (b) => b.style === 'normal' && b.text.split(/\s+/).filter(Boolean).length > 85
  )
  if (longParas.length > 0) {
    flags.push(`${longParas.length} paragraph(s) exceed 85 words — consider splitting for mobile readability.`)
  }
  return flags
}
