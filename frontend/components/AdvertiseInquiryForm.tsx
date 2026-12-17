'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, Send } from 'lucide-react'

interface Props {
  selectedTier?: string
}

export function AdvertiseInquiryForm({ selectedTier = 'Professional' }: Props) {
  const [company, setCompany] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [packageTier, setPackageTier] = useState(selectedTier)
  const [format, setFormat] = useState('The Briefing Newsletter Sponsorship')
  const [budget, setBudget] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (selectedTier) setPackageTier(selectedTier)
  }, [selectedTier])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')

    try {
      const res = await fetch('/api/advertise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company, name, email, packageTier, format, budget, message }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send inquiry. Please email hello@theplatformng.com directly.')
        setStatus('error')
        return
      }
      setStatus('success')
    } catch {
      setErrorMsg('Network error. Please email hello@theplatformng.com directly.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-8 text-center space-y-3">
        <CheckCircle size={36} className="mx-auto text-emerald-700 dark:text-emerald-400" />
        <h3 className="text-xl font-bold text-ink">Inquiry Received</h3>
        <p className="text-sm text-muted max-w-md mx-auto">
          Thank you, <strong className="text-ink">{name}</strong>. Our commercial desk has received your{' '}
          <strong className="text-ink">{packageTier}</strong> brief for{' '}
          <strong className="text-ink">{company}</strong> and will reply to{' '}
          <span className="font-mono text-xs">{email}</span> within 1 business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setCompany('')
            setName('')
            setEmail('')
            setMessage('')
            setStatus('idle')
          }}
          className="mt-2 px-4 py-2 rounded-lg border border-line bg-white dark:bg-neutral-900 text-xs font-bold text-ink hover:border-navy transition-colors"
        >
          Send Another Inquiry
        </button>
      </div>
    )
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm rounded-lg border border-line bg-white dark:bg-neutral-900 text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-navy/30'

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-paper p-6 sm:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Company / Brand *
          </label>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Zenith Bank, Paystack"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Work Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Package Tier
          </label>
          <select
            value={packageTier}
            onChange={(e) => setPackageTier(e.target.value)}
            className={inputClass}
          >
            <option value="Starter">Starter (2-week campaign)</option>
            <option value="Professional">Professional (4-week campaign)</option>
            <option value="Enterprise">Enterprise (Custom multi-channel)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Primary Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className={inputClass}
          >
            <option value="The Briefing Newsletter Sponsorship">The Briefing Newsletter Sponsorship</option>
            <option value="Sponsored / Partner Article">Sponsored / Partner Article</option>
            <option value="Display Banner (300x250 / 728x90)">Display Banner (300×250 / 728×90)</option>
            <option value="Multi-Channel Campaign">Multi-Channel Campaign</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
            Estimated Budget (Optional)
          </label>
          <input
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. ₦500,000 – ₦2,000,000"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
          Campaign Goals / Timeline
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your target launch dates, audience, or media kit questions..."
          className={inputClass}
        />
      </div>

      {status === 'error' && (
        <p className="text-xs font-semibold text-red-700 dark:text-red-400">{errorMsg}</p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <p className="text-xs text-muted">
          Or email us directly at{' '}
          <a href="mailto:hello@theplatformng.com" className="text-navy underline font-semibold">
            hello@theplatformng.com
          </a>
        </p>
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy text-white text-sm font-bold hover:bg-navy-dark transition-colors disabled:opacity-60"
        >
          <Send size={15} />
          {status === 'submitting' ? 'Sending...' : 'Submit Campaign Brief'}
        </button>
      </div>
    </form>
  )
}
