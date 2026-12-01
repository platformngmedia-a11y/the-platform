import Anthropic from '@anthropic-ai/sdk'
import {
  checkReadabilityFlags,
  extractJsonObject,
  slugifyText,
  toSanityPortableText,
  type EditorialBlock,
} from './sourceTextExtractor'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const MODEL = 'claude-opus-4-8'

export interface CandidateIssue {
  title: string
  summary: string
  whyItMatters: string
  suggestedAngle: string
  urgency: 'breaking' | 'developing' | 'evergreen'
  categorySlug: string
}

export interface GeneratedAnalysis {
  title: string
  slug: string
  excerpt: string
  paragraphs: EditorialBlock[]
  tags: string[]
  categorySlug: string
  readingTime: number
  wordCount: number
  seoTitle: string
  seoDescription: string
  imagePrompt: string
  imageAlt: string
  sources: Array<{ name: string; url: string }>
  qualityFlags: string[]
}

const DESK_PROMPT = `You are the research desk of The Platform (theplatformng.com), Nigeria's home of trustworthy journalism. Tagline: "Dependable. True. Engaging."

Your job is to find the biggest developing Nigerian stories and rank them by ANALYSIS POTENTIAL:
- Consequence: does it materially affect Nigerians' lives, money, safety, or rights?
- Contestation: are there genuinely competing viewpoints worth synthesising?
- Coverage gap: are outlets reporting fragments without connecting the full picture?
- Durability: will the analysis still be relevant in a week?

Prefer politics, economy, security, governance, and technology stories with national significance. Avoid celebrity gossip, one-day wonder stories, and topics already covered in recent newsroom headlines unless there is a major new angle.`

const WRITER_PROMPT = `You are a senior analyst at The Platform (theplatformng.com), Nigeria's home of trustworthy journalism. Tagline: "Dependable. True. Engaging."

You write NEWS ANALYSIS — clear, human-readable synthesis pieces that go beyond headlines to explain what events mean for Nigeria.

EDITORIAL VOICE & HUMAN RHYTHM:
- Plain-spoken, authoritative Nigerian English — never stiff, academic, or robotic.
- Short, breathable paragraphs (1–3 sentences, max ~70 words) designed for mobile reading.
- Vary sentence rhythm: pair concrete analytical sentences with sharp, punchy takeaways.
- Connect policy to lived reality using verified numbers and affected populations from your research — never invent fictional characters or unverified estimates.

BANNED AI CLICHÉS (NEVER USE):
- "amidst mounting concerns", "in a bold move", "underscores the urgent need", "pivotal juncture", "it remains to be seen", "comprehensive framework", "testament to", "stark reminder", "delve", "tapestry", "evolving landscape".
- Avoid starting consecutive paragraphs with "Meanwhile,", "Furthermore,", or "Moreover,".

ATTRIBUTION & SOURCING STYLE:
- Attribute directly to primary institutions, officials, filings, and datasets whenever possible (e.g., "Central Bank circulars show", "National Bureau of Statistics data indicates", "the Finance Ministry stated").
- Avoid repeating robotic aggregator phrases like "multiple online sources indicate" or "according to online reports" — use generic press attribution at most once if needed, and never copy phrasing from rival media outlets.
- Facts, figures, and quotes must come strictly from your research. Present contested claims fairly.

STRUCTURE & SCANNABILITY:
- Sharp opening framing the central question the analysis answers.
- Optional "callout" block (calloutType: "info") near the top summarizing 2–3 key facts ("At a glance") so mobile readers can scan immediately.
- Context: how we got here.
- Competing arguments or trade-offs, weighed honestly (use "blockquote" only for verbatim official quotes).
- Practical consequences for Nigerians and a measured closing assessment of what to watch next.
- Use 2–4 crisp "h3" subheadings to guide the reader. Target 700–950 words.`

function extractText(message: Anthropic.Message): string {
  return message.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
}

export async function discoverIssues(recentHeadlines: string[] = []): Promise<CandidateIssue[]> {
  const recentBlock =
    recentHeadlines.length > 0
      ? `\nRECENTLY COVERED BY OUR NEWSROOM (skip unless there is a major new angle):\n${recentHeadlines
          .slice(0, 25)
          .map((t) => `- ${t}`)
          .join('\n')}\n`
      : ''

  const stream = anthropic.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    system: DESK_PROMPT,
    tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 8 }],
    messages: [
      {
        role: 'user',
        content: `Search the web for the biggest Nigerian news stories from the past 72 hours. Today's date: ${new Date().toDateString()}.
${recentBlock}
Then return ONLY a valid JSON object (no markdown fences) with this exact structure:
{
  "issues": [
    {
      "title": "Short working title for the analysis piece",
      "summary": "2-3 sentences on what happened, with the key facts and figures you found",
      "whyItMatters": "1-2 sentences on the consequence for Nigerians",
      "suggestedAngle": "The analysis angle a senior editor would pitch — the question the piece answers",
      "urgency": "breaking" | "developing" | "evergreen",
      "categorySlug": "one of: politics, economy, nigeria, world, sport, technology, healthcare"
    }
  ]
}

Return 5-6 issues, ranked best analysis candidate first.`,
      },
    ],
  })

  const message = await stream.finalMessage()
  const parsed = extractJsonObject<{ issues: CandidateIssue[] }>(extractText(message))
  return parsed.issues ?? []
}

export async function draftAnalysis(issue: {
  title: string
  summary?: string
  suggestedAngle?: string
  categorySlug?: string
}): Promise<GeneratedAnalysis> {
  const stream = anthropic.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    thinking: { type: 'adaptive' },
    system: WRITER_PROMPT,
    tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 10 }],
    messages: [
      {
        role: 'user',
        content: `Research and write a full News Analysis piece for The Platform. Today's date: ${new Date().toDateString()}.

TOPIC: ${issue.title}
${issue.summary ? `WHAT WE KNOW: ${issue.summary}` : ''}
${issue.suggestedAngle ? `EDITORIAL ANGLE: ${issue.suggestedAngle}` : ''}

First, search the web to gather current facts, figures, official statements, and competing viewpoints. Then write the piece attributing directly to primary institutions, officials, and datasets (never repeating generic "multiple online sources indicate" clichés).

Return ONLY a valid JSON object (no markdown fences) with this exact structure:
{
  "title": "Analysis headline — a sharp question or tension, under 14 words",
  "slug": "url-slug-derived-from-title",
  "excerpt": "2-3 sentence standfirst for listing pages (40-60 words)",
  "paragraphs": [
    { "style": "normal", "text": "..." },
    { "style": "callout", "calloutType": "info", "text": "At a glance: 2-3 concise verified facts..." },
    { "style": "h3", "text": "Short subheading" },
    { "style": "normal", "text": "..." },
    { "style": "blockquote", "text": "Verbatim official quote if applicable" }
  ],
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "categorySlug": "${issue.categorySlug || 'politics'}",
  "seoTitle": "SEO title under 60 characters",
  "seoDescription": "Meta description 140-160 characters",
  "imagePrompt": "A detailed prompt for an AI image generator: an editorial illustration for this analysis in the visual language of Economist/FT opinion art. Describe composition, symbolism, colour palette (deep navy, Nigerian-flag green, warm gold accents, off-white background), lighting, and style. Must end with: 'No text, no words, no letters anywhere in the image. Wide 16:9 composition with negative space at the top.'",
  "imageAlt": "Descriptive alt text (12-20 words) explaining the editorial illustration — never use placeholders like '.'",
  "sources": [
    { "name": "Institution or primary source name", "url": "https://..." }
  ]
}

List the real primary institutions, documents, and pages you drew on in the "sources" array.`,
      },
    ],
  })

  const message = await stream.finalMessage()
  const parsed = extractJsonObject<Omit<GeneratedAnalysis, 'readingTime' | 'wordCount' | 'qualityFlags'>>(
    extractText(message)
  )

  const blocks: EditorialBlock[] = Array.isArray(parsed.paragraphs) ? parsed.paragraphs : []
  const wordCount = blocks.reduce((acc, p) => acc + (p?.text ? p.text.split(/\s+/).filter(Boolean).length : 0), 0)
  const qualityFlags = checkReadabilityFlags(blocks)

  return {
    ...parsed,
    paragraphs: blocks,
    slug: slugifyText(parsed.slug || parsed.title),
    wordCount,
    readingTime: Math.max(1, Math.round(wordCount / 200)),
    qualityFlags,
  }
}

export function analysisToPortableText(paragraphs: EditorialBlock[]) {
  return toSanityPortableText(paragraphs)
}
