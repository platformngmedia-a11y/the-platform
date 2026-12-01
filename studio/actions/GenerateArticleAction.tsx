import { useState } from 'react'
import type { DocumentActionProps } from 'sanity'

const FRONTEND_URL = process.env.SANITY_STUDIO_FRONTEND_URL ?? 'https://theplatformng.com'
const GENERATE_SECRET = process.env.SANITY_STUDIO_GENERATE_SECRET ?? ''

export function GenerateArticleAction(props: DocumentActionProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [dialog, setDialog] = useState<any>(null)

  if (props.type !== 'newsLead') return null

  return {
    label:    isGenerating ? 'Generating…' : 'Generate Article Draft',
    disabled: isGenerating || props.draft?.status === 'published',
    tone:     'positive' as const,
    onHandle: async () => {
      setIsGenerating(true)
      setDialog(null)
      try {
        const res = await fetch(`${FRONTEND_URL}/api/lead/generate`, {
          method:  'POST',
          headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${GENERATE_SECRET}`,
          },
          body: JSON.stringify({ leadId: props.id }),
        })

        const data = await res.json()

        if (!res.ok) {
          setDialog({
            type: 'dialog',
            header: 'Generation failed',
            content: (
              <div style={{ padding: '1rem' }}>
                <p style={{ color: 'red' }}>{data.error ?? 'Unknown error'}</p>
              </div>
            ),
            onClose: () => setDialog(null),
          })
          return
        }

        setDialog({
          type: 'dialog',
          header: 'Article draft created',
          content: (
            <div style={{ padding: '1rem', lineHeight: 1.6 }}>
              <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{data.title}</p>
              {data.providerUsed && (
                <p style={{ fontSize: '0.8rem', color: '#444', marginBottom: '0.5rem' }}>
                  <strong>Model:</strong> {data.providerUsed} ({data.modelUsed}) &bull;{' '}
                  <strong>Source text:</strong>{' '}
                  {data.sourceFetched ? 'Full article extracted' : 'Headline/summary only'}
                </p>
              )}
              {data.imageAlt && (
                <p style={{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }}>
                  <strong>Suggested Image Alt:</strong> {data.imageAlt}
                </p>
              )}
              {Array.isArray(data.qualityFlags) && data.qualityFlags.length > 0 && (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '0.5rem 0.75rem', borderRadius: '4px', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#92400e' }}>
                  {data.qualityFlags.map((f: string, idx: number) => (
                    <div key={idx}>• {f}</div>
                  ))}
                </div>
              )}
              <p style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                The draft article has been saved. Open it to review, add your photo, and publish when ready.
              </p>
              <a
                href={data.studioUrl}
                style={{
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  background: '#0f2a51',
                  color: '#fff',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                }}
              >
                Open Draft Article →
              </a>
            </div>
          ),
          onClose: () => setDialog(null),
        })
      } catch (err: any) {
        setDialog({
          type: 'dialog',
          header: 'Network error',
          content: (
            <div style={{ padding: '1rem' }}>
              <p style={{ color: 'red' }}>{err.message}</p>
            </div>
          ),
          onClose: () => setDialog(null),
        })
      } finally {
        setIsGenerating(false)
      }
    },
    dialog,
  }
}
