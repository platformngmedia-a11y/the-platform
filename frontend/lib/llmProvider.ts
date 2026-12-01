import Anthropic from '@anthropic-ai/sdk'

export type AIProvider = 'anthropic' | 'openai' | 'gemini' | 'groq'

export interface GenerateTextOptions {
  system: string
  user: string
  maxTokens?: number
  temperature?: number
  provider?: AIProvider
  model?: string
}

export function getActiveProvider(): AIProvider {
  const configured = (process.env.AI_PROVIDER || '').toLowerCase().trim()
  if (configured === 'openai' || configured === 'gemini' || configured === 'groq' || configured === 'anthropic') {
    return configured
  }
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  if (process.env.OPENAI_API_KEY) return 'openai'
  if (process.env.GEMINI_API_KEY) return 'gemini'
  if (process.env.GROQ_API_KEY) return 'groq'
  return 'anthropic'
}

/**
 * Unified editorial LLM runner supporting Claude (Anthropic), OpenAI GPT,
 * Google Gemini, and Groq (Llama) via zero-extra-dependency REST / SDK calls.
 * Configure via AI_PROVIDER + AI_MODEL env vars.
 */
export async function generateEditorialText({
  system,
  user,
  maxTokens = 2500,
  temperature = 0.4,
  provider = getActiveProvider(),
  model,
}: GenerateTextOptions): Promise<{ text: string; provider: AIProvider; model: string }> {
  const selectedModel = model || process.env.AI_MODEL

  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) throw new Error('OPENAI_API_KEY is not configured')
    const openaiModel = selectedModel || 'gpt-4o'

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: openaiModel,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    })

    if (!res.ok) {
      throw new Error(`OpenAI API error (${res.status}): ${(await res.text()).slice(0, 300)}`)
    }
    const data = await res.json()
    return {
      text: data?.choices?.[0]?.message?.content || '',
      provider: 'openai',
      model: openaiModel,
    }
  }

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) throw new Error('GEMINI_API_KEY is not configured')
    const geminiModel = selectedModel || 'gemini-2.5-flash'

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: {
            temperature,
            maxOutputTokens: maxTokens,
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    if (!res.ok) {
      throw new Error(`Gemini API error (${res.status}): ${(await res.text()).slice(0, 300)}`)
    }
    const data = await res.json()
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p?.text || '')
        .join('\n') || ''
    return { text, provider: 'gemini', model: geminiModel }
  }

  if (provider === 'groq') {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) throw new Error('GROQ_API_KEY is not configured')
    const groqModel = selectedModel || 'llama-3.3-70b-versatile'

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: groqModel,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    })

    if (!res.ok) {
      throw new Error(`Groq API error (${res.status}): ${(await res.text()).slice(0, 300)}`)
    }
    const data = await res.json()
    return {
      text: data?.choices?.[0]?.message?.content || '',
      provider: 'groq',
      model: groqModel,
    }
  }

  // Default: Anthropic Claude with retry on transient overload (529)
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const claudeModel = selectedModel || 'claude-sonnet-4-6'
  const maxRetries = 3

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const message = await anthropic.messages.create({
        model: claudeModel,
        max_tokens: maxTokens,
        temperature,
        system,
        messages: [{ role: 'user', content: user }],
      })
      const text = message.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('\n')
      return { text, provider: 'anthropic', model: claudeModel }
    } catch (err: any) {
      const isOverloaded = err?.status === 529 || err?.error?.error?.type === 'overloaded_error'
      if (isOverloaded && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, attempt * 6000))
        continue
      }
      throw err
    }
  }

  throw new Error('AI provider unavailable after retries — please try again shortly')
}
