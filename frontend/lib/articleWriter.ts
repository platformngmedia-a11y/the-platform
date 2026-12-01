import { generateEditorialText, type AIProvider } from './llmProvider'
import {
  checkReadabilityFlags,
  extractJsonObject,
  slugifyText,
  toSanityPortableText,
  type EditorialBlock,
} from './sourceTextExtractor'

export interface LeadInput {
  headline:     string
  summary:      string
  sourceText?:  string
  sourceFetched?: boolean
  sourceOrg:    string
  sourceLevel:  string
  category:     string
  zone?:        string | null
  sourceUrl:    string
  editorNotes?: string
  provider?:    AIProvider
}

export interface GeneratedArticle {
  title:          string
  slug:           string
  excerpt:        string
  paragraphs:     EditorialBlock[]
  tags:           string[]
  category:       string
  readingTime:    number
  wordCount:      number
  seoTitle:       string
  seoDescription: string
  imagePrompt:    string
  imageAlt:       string
  providerUsed:   AIProvider
  modelUsed:      string
  qualityFlags:   string[]
}

const PLATFORM_PROMPT = `You are a senior reporter at The Platform (theplatformng.com), Nigeria's home of dependable, factual journalism.
Tagline: "Dependable. True. Engaging."

HUMAN NEWSROOM VOICE:
- Write in crisp, plain-spoken Nigerian English — direct, authoritative, never robotic or academic.
- Start sentences with the real actor and action ("The Central Bank raised...", not "In a bold move aimed at curbing inflation, the Central Bank...").
- Keep paragraphs short for mobile readers (85% mobile audience): 1 to 3 sentences max (under 70 words per paragraph).
- Vary sentence rhythm naturally: follow an 18-word explanatory sentence with a sharp 7-word sentence.
- Connect policy or events to concrete public impact ONLY where supported by the source material.

FACTUAL & ANTI-FABRICATION GUARDRAILS (CRITICAL):
- Cite specific numbers, dates, locations, quotes, and demographics ONLY when present in the provided source text, summary, or editor notes.
- NEVER invent fictional composite people (no "Consider Chidi, a trader in Lagos..."), unverified statistics, or fake quotes.
- If the source material is brief, write a tight, honest 350–450 word report instead of padding with generic speculation.

BANNED AI CLICHÉS (NEVER USE THESE PHRASES):
- "amidst mounting concerns", "in a bold move", "underscores the urgent need", "pivotal juncture", "it remains to be seen", "comprehensive framework", "testament to", "stark reminder", "delve", "tapestry", "evolving landscape", "beacon of hope".
- Do not start consecutive paragraphs with transition crutches like "Meanwhile,", "Furthermore,", "Moreover,", or "Additionally,".

STRUCTURE & SCANNABILITY:
- Open with a sharp 1–2 sentence lead covering who, what, where, when, and why it matters today.
- Follow with 5–8 focused blocks tailored to the story's depth (never pad).
- Include 1–2 short "h3" subheadings ONLY if the story exceeds ~450 words.
- Use "blockquote" ONLY for a real verbatim quote from the source.
- Optionally include 1 concise "callout" block (calloutType: "info") summarizing 2–3 key facts or numbers when it helps mobile readers scan fast.
- End with one grounded, forward-looking line on what happens next (timelines, scheduled hearings, or immediate policy dates).`

export async function generateArticle(lead: LeadInput): Promise<GeneratedArticle> {
  const sourceSection = lead.sourceText && lead.sourceText.trim().length > 0
    ? `EXTRACTED SOURCE ARTICLE TEXT:\n${lead.sourceText}`
    : `SOURCE FULL TEXT: Unavailable (could not auto-extract from URL — rely strictly on the headline, summary, and editor notes without inventing unverified facts).`

  const userMessage = `
Write a news article for The Platform based on this verified lead:

SOURCE HEADLINE: ${lead.headline}
SOURCE SUMMARY: ${lead.summary || '(none provided)'}
SOURCE ORGANISATION: ${lead.sourceOrg}
SOURCE LEVEL: ${lead.sourceLevel}
CATEGORY: ${lead.category}
${lead.zone ? `GEOPOLITICAL ZONE: ${lead.zone.replace('_', ' ')}` : ''}
${lead.editorNotes ? `EDITOR NOTES / ANGLE: ${lead.editorNotes}` : ''}
ORIGINAL SOURCE URL: ${lead.sourceUrl}

${sourceSection}

Return ONLY a valid JSON object (no markdown fences) with this exact structure:
{
  "title": "Active-voice headline under 12 words (no clickbait)",
  "slug": "url-slug-derived-from-title",
  "excerpt": "2-sentence standfirst summarizing the news and why it matters (35-55 words)",
  "paragraphs": [
    { "style": "normal", "text": "Sharp lead paragraph..." },
    { "style": "callout", "calloutType": "info", "text": "Key takeaway or verified figure (optional)" },
    { "style": "normal", "text": "Context and human impact grounded in the source..." },
    { "style": "blockquote", "text": "Verbatim official quote if present in source (optional)" },
    { "style": "h3", "text": "Short scannable subheading (optional for >450-word pieces)" },
    { "style": "normal", "text": "Forward-looking closing paragraph..." }
  ],
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "category": "${lead.category}",
  "seoTitle": "SEO title under 60 characters",
  "seoDescription": "Meta description 140-160 characters summarizing the verified news",
  "imagePrompt": "Editorial photojournalism / illustration brief matching this story (16:9 composition, no text/letters anywhere in the image)",
  "imageAlt": "Descriptive alt text (12-20 words) describing the scene — never use placeholders like '.'"
}
`

  const { text, provider, model } = await generateEditorialText({
    system: PLATFORM_PROMPT,
    user: userMessage,
    maxTokens: 2800,
    temperature: 0.35,
    provider: lead.provider,
  })

  const parsed = extractJsonObject<
    Omit<GeneratedArticle, 'readingTime' | 'wordCount' | 'providerUsed' | 'modelUsed' | 'qualityFlags'>
  >(text)

  const blocks: EditorialBlock[] = Array.isArray(parsed.paragraphs) ? parsed.paragraphs : []
  const wordCount = blocks.reduce(
    (acc, p) => acc + (p?.text ? p.text.split(/\s+/).filter(Boolean).length : 0),
    0
  )
  const readingTime = Math.max(1, Math.round(wordCount / 200))
  const qualityFlags = checkReadabilityFlags(blocks)

  if (!lead.sourceFetched) {
    qualityFlags.unshift('Source URL full text could not be auto-extracted; editor should verify facts against original source before publishing.')
  }

  return {
    ...parsed,
    paragraphs: blocks,
    slug: slugifyText(parsed.slug || parsed.title),
    wordCount,
    readingTime,
    imagePrompt: parsed.imagePrompt || '',
    imageAlt: parsed.imageAlt || parsed.title,
    providerUsed: provider,
    modelUsed: model,
    qualityFlags,
  }
}

// Convert generated blocks to Sanity Portable Text (supporting normal, h3, blockquote, callout)
export function toPortableText(paragraphs: EditorialBlock[]) {
  return toSanityPortableText(paragraphs)
}
