import type { Metadata } from 'next'
import Link from 'next/link'
import { PrintMediaKitButton } from '@/components/PrintMediaKitButton'

export const metadata: Metadata = {
  title: 'Media Kit & Rate Specs | The Platform',
  description:
    'Official 2026 media kit, audience snapshot, and advertising specifications for The Platform (theplatformng.com).',
  alternates: { canonical: '/media-kit' },
}

export default function MediaKitPage() {
  const stats = [
    { value: '90%', label: 'Nigerian Readership', note: 'Lagos, Abuja, Port Harcourt & nationwide' },
    { value: '85%+', label: 'Mobile-First Traffic', note: 'Fast-loading editorial pages & PWA' },
    { value: '40,000+', label: 'The Briefing Readers', note: 'Daily 7:00 AM curated digest' },
    { value: '100%', label: 'Brand-Safe Context', note: 'Verification-first, fact-checked reporting' },
  ]

  const specs = [
    {
      format: 'The Briefing Sponsorship',
      placement: '7:00 AM Daily Newsletter (Top Banner + Native Blurb)',
      dimensions: '600×200px PNG/JPG + 60-word copy + CTA link',
      label: 'Presented by / Sponsored',
    },
    {
      format: 'Sponsored / Partner Article',
      placement: 'Homepage Spotlight + Category Feed + Social Boost',
      dimensions: '600–900 words + 1600×900px 16:9 hero photo',
      label: 'Partner Content (Paid for by)',
    },
    {
      format: 'Sidebar Rectangle',
      placement: 'Homepage & Article Page Sticky Sidebar',
      dimensions: '300×250px (600×500px Retina), ≤150KB',
      label: 'Advertisement',
    },
    {
      format: 'Section Leaderboard',
      placement: 'Between Major Homepage / Category Bands',
      dimensions: '728×90px Desktop / 320×100px Mobile, ≤150KB',
      label: 'Advertisement',
    },
  ]

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <header className="border-b-4 border-navy pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold mb-1">
            The Platform Media Ltd • Official Media Kit
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-ink tracking-tight">
            Audience &amp; Advertising Guide
          </h1>
          <p className="text-sm text-muted mt-1">
            theplatformng.com — Dependable. True. Engaging.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <PrintMediaKitButton />
          <Link
            href="/advertise#inquiry"
            className="px-4 py-2 rounded-lg border border-line bg-paper text-ink text-xs font-bold hover:border-navy transition-colors"
          >
            Request Rate Card
          </Link>
        </div>
      </header>

      {/* Audience Snapshot */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold uppercase tracking-tight text-ink border-b-2 border-ink pb-2">
          1. Audience Snapshot
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-paper p-4">
              <div className="font-serif text-2xl sm:text-3xl font-black text-navy">{s.value}</div>
              <div className="text-xs font-bold text-ink mt-1">{s.label}</div>
              <div className="text-xs text-muted mt-0.5 leading-snug">{s.note}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">
          * Verified Google Analytics 4 (GA4) monthly traffic exports and newsletter open-rate snapshots are shared directly with agency partners upon inquiry.
        </p>
      </section>

      {/* Ad Specifications */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold uppercase tracking-tight text-ink border-b-2 border-ink pb-2">
          2. Formats &amp; Creative Specifications
        </h2>
        <div className="overflow-x-auto border border-line rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-paper border-b border-line text-ink">
                <th className="py-3 px-4 font-bold">Format</th>
                <th className="py-3 px-4 font-bold">Placement</th>
                <th className="py-3 px-4 font-bold">Dimensions / Specs</th>
                <th className="py-3 px-4 font-bold">Disclosure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {specs.map((row) => (
                <tr key={row.format}>
                  <td className="py-3 px-4 font-semibold text-ink">{row.format}</td>
                  <td className="py-3 px-4 text-muted">{row.placement}</td>
                  <td className="py-3 px-4 text-muted font-mono text-xs">{row.dimensions}</td>
                  <td className="py-3 px-4 text-ink font-medium">{row.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Editorial Independence */}
      <section className="rounded-xl border border-line bg-paper p-6 space-y-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink">
          3. Editorial Independence &amp; Disclosure Policy
        </h2>
        <p className="text-xs sm:text-sm text-muted leading-relaxed">
          The Platform maintains a strict firewall between our newsroom and commercial partnerships. Paid campaigns and partner articles are clearly labelled (<em>Advertisement</em> or <em>Partner Content</em>) in accordance with international journalism standards. Advertisers do not influence independent reporting or fact-check verdicts.
        </p>
      </section>

      {/* Commercial Contact */}
      <section className="border-t border-line pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm">
        <div>
          <p className="font-bold text-ink">Commercial &amp; Partnerships Desk — The Platform Media Ltd</p>
          <p className="text-muted">Lagos, Nigeria • Registered in Nigeria</p>
        </div>
        <div className="sm:text-right">
          <a href="mailto:hello@theplatformng.com" className="font-mono font-bold text-navy hover:underline">
            hello@theplatformng.com
          </a>
          <p className="text-xs text-muted">Response time: within 1 business day</p>
        </div>
      </section>
    </main>
  )
}
