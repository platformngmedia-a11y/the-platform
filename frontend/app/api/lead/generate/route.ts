import { adminClient } from '@/lib/sanity/adminClient'
import { generateArticle, toPortableText } from '@/lib/articleWriter'
import { extractSourceArticleText } from '@/lib/sourceTextExtractor'
import type { AIProvider } from '@/lib/llmProvider'

export const maxDuration = 120

const ALLOWED_ORIGINS = [
  'https://platformngmedia-studio.sanity.studio',
  'https://www.sanity.io',
  'https://sanity.io',
  'http://localhost:3333',
]

function corsHeaders(origin: string | null) {
  const allowed = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin':  allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  }
}

function mapSourceType(sourceLevel?: string): 'official' | 'government' | 'news' | 'other' {
  if (sourceLevel === 'federal' || sourceLevel === 'state') return 'government'
  if (sourceLevel === 'press' || sourceLevel === 'international' || sourceLevel === 'sport') return 'news'
  if (sourceLevel === 'ngo') return 'official'
  return 'other'
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) })
}

export async function POST(request: Request) {
  const origin  = request.headers.get('origin')
  const headers = { 'Content-Type': 'application/json', ...corsHeaders(origin) }

  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.GENERATE_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers })
  }

  let leadId: string
  let requestedProvider: AIProvider | undefined
  try {
    const body = await request.json()
    leadId = body.leadId
    if (!leadId) throw new Error('Missing leadId')
    if (
      body.provider === 'gemini' ||
      body.provider === 'anthropic' ||
      body.provider === 'openai' ||
      body.provider === 'groq'
    ) {
      requestedProvider = body.provider
    }
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400, headers })
  }

  // Fetch the lead from Sanity
  const lead = await adminClient.fetch(
    `*[_type == "newsLead" && _id == $id][0]`,
    { id: leadId }
  )
  if (!lead) {
    return Response.json({ error: 'Lead not found' }, { status: 404, headers })
  }

  // Fetch category reference and extract full source article text in parallel
  const [category, extractedSource] = await Promise.all([
    adminClient.fetch(
      `*[_type == "category" && slug.current == $slug][0]{ _id }`,
      { slug: lead.category }
    ),
    extractSourceArticleText(lead.sourceUrl),
  ])

  let generated
  try {
    generated = await generateArticle({
      headline:      lead.sourceHeadline,
      summary:       lead.sourceSummary ?? '',
      sourceText:    extractedSource.text,
      sourceFetched: extractedSource.fetched,
      sourceOrg:     lead.sourceOrg,
      sourceLevel:   lead.sourceLevel,
      category:      lead.category,
      zone:          lead.zone,
      sourceUrl:     lead.sourceUrl,
      editorNotes:   lead.editorNotes,
      provider:      requestedProvider,
    })
  } catch (err: any) {
    return Response.json({ error: `Generation failed: ${err.message}` }, { status: 500, headers })
  }

  const editorNotesParts: string[] = []
  if (lead.editorNotes) editorNotesParts.push(lead.editorNotes.trim())
  editorNotesParts.push(
    `[AI Draft] Provider: ${generated.providerUsed} (${generated.modelUsed}) | Source text extracted: ${
      extractedSource.fetched ? `${extractedSource.charCount} chars` : 'No (headline/summary only)'
    }`
  )
  if (generated.qualityFlags.length > 0) {
    editorNotesParts.push(`Review checks:\n- ${generated.qualityFlags.join('\n- ')}`)
  }

  const draftId = `drafts.${crypto.randomUUID()}`
  const doc: Record<string, any> = {
    _id:                  draftId,
    _type:                'article',
    title:                generated.title,
    slug:                 { _type: 'slug', current: generated.slug },
    excerpt:              generated.excerpt,
    body:                 toPortableText(generated.paragraphs),
    tags:                 generated.tags,
    contentType:          'news',
    readingTime:          generated.readingTime,
    wordCount:            generated.wordCount,
    seoTitle:             generated.seoTitle,
    seoDescription:       generated.seoDescription,
    suggestedImagePrompt: generated.imagePrompt,
    editorNotes:          editorNotesParts.join('\n\n'),
    publishedAt:          new Date().toISOString(),
    isBreaking:           false,
    isFeatured:           false,
    isEditorsPick:        false,
  }

  if (lead.sourceUrl || lead.sourceOrg) {
    doc.sourcesUsed = [
      {
        _key: crypto.randomUUID(),
        name: lead.sourceOrg || 'Original Source',
        url:  lead.sourceUrl || undefined,
        type: mapSourceType(lead.sourceLevel),
      },
    ]
  }

  if (category?._id) {
    doc.categories = [{ _type: 'reference', _ref: category._id, _key: crypto.randomUUID() }]
  }

  try {
    await adminClient.createOrReplace(doc)
    await adminClient.patch(leadId).set({ status: 'writing' }).commit()
  } catch (err: any) {
    const detail = err?.response?.body?.error?.reason ?? err.message
    return Response.json({ error: `Could not save draft to Sanity: ${detail}` }, { status: 502, headers })
  }

  return Response.json({
    success:      true,
    draftId,
    articleId:    draftId.replace('drafts.', ''),
    title:        generated.title,
    imageAlt:     generated.imageAlt,
    providerUsed: generated.providerUsed,
    modelUsed:    generated.modelUsed,
    sourceFetched: extractedSource.fetched,
    qualityFlags: generated.qualityFlags,
    studioUrl:    `https://platformngmedia-studio.sanity.studio/structure/article;${draftId}`,
  }, { headers })
}
