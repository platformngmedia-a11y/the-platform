import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText, Mail, ShieldCheck, Smartphone, Target } from 'lucide-react'
import { AdvertisePackagesAndForm } from '@/components/AdvertisePackagesAndForm'

export const metadata: Metadata = {
  title: 'Advertise With Us | The Platform',
  description:
    'Reach engaged Nigerian audiences through sponsored articles, display ads, and The Briefing 7:00 AM daily newsletter on The Platform (theplatformng.com).',
  alternates: { canonical: '/advertise' },
}

export default function AdvertisePage() {
  const stats = [
    { value: '90%', label: 'Nigerian Readership' },
    { value: '85%+', label: 'Mobile-First Traffic' },
    { value: '40,000+', label: 'The Briefing Readers' },
    { value: '100%', label: 'Brand-Safe Journalism' },
  ]

  const commitments = [
    { icon: Target, label: 'Nigerian-focused decision-makers' },
    { icon: Smartphone, label: 'Mobile-first readership across all devices' },
    { icon: ShieldCheck, label: 'Strict brand-safe editorial firewall' },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#122840] via-[#1a3a5c] to-[#122840] text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-gold/20 text-gold text-xs font-extrabold uppercase tracking-widest">
            Commercial &amp; Partnerships
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight">
            Advertise With The Platform
          </h1>
          <p className="text-base sm:text-lg text-gray-200 max-w-2xl mx-auto leading-relaxed">
            Reach engaged Nigerian audiences alongside independent, fact-checked journalism. Your brand deserves credible, high-trust placement.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#inquiry"
              className="px-6 py-3 rounded-lg bg-gold text-[#111111] text-sm font-bold hover:brightness-105 transition"
            >
              Book a Campaign
            </a>
            <Link
              href="/media-kit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 text-white border border-white/30 text-sm font-bold hover:bg-white/20 transition"
            >
              <FileText size={16} />
              View Media Kit (PDF)
            </Link>
          </div>
        </div>
      </section>

      {/* Verified Audience Snapshot */}
      <section id="media-kit" className="max-w-6xl mx-auto px-4 py-12 scroll-mt-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-paper p-5 text-center">
              <div className="font-serif text-3xl font-black text-navy">{s.value}</div>
              <div className="text-xs font-bold text-ink mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {commitments.map((item, i) => {
            const Icon = item.icon
            return (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-line p-4">
                <Icon size={28} className="text-navy shrink-0" />
                <p className="text-sm font-semibold text-ink">{item.label}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Flagship Sponsorship: The Briefing */}
      <section className="bg-paper border-y border-line py-12">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
              Highest-Engagement Inventory
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-ink">
              Sponsor &ldquo;The Briefing&rdquo; (7:00 AM Daily)
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Put your brand directly in the morning inbox of 40,000+ Nigerian professionals, executives, and policy-watchers—with exclusive top-banner placement and native copy.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/newsletter"
              className="px-4 py-2.5 rounded-lg border border-line bg-white dark:bg-neutral-950 text-ink text-xs font-bold hover:border-navy transition-colors"
            >
              Preview Newsletter
            </Link>
            <a
              href="#inquiry"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy text-white text-xs font-bold hover:bg-navy-dark transition-colors"
            >
              <Mail size={14} />
              Reserve a Week
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Packages + Campaign Brief Form */}
      <AdvertisePackagesAndForm />
    </div>
  )
}
