import type { Metadata } from 'next'
import { NewsletterStrip } from '@/components/NewsletterStrip'
import { CheckCircle, Clock, ShieldCheck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Subscribe to The Briefing | Daily 7:00 AM Nigerian News Digest',
  description:
    'Join 40,000+ readers receiving The Briefing every morning at 7:00 AM — Nigeria’s most dependable digest on politics, economy, and fact-checked news.',
  alternates: {
    canonical: '/newsletter',
  },
}

export default function NewsletterPage() {
  return (
    <main className="min-h-screen bg-white">
      <NewsletterStrip variant="full" />

      <section className="max-w-4xl mx-auto px-4 py-14 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
            Why Readers Start Their Day With The Briefing
          </h2>
          <p className="text-sm text-muted mt-2">
            Built for busy Nigerians who want verified context without the noise of clickbait blogs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-line bg-paper p-6 space-y-2">
            <Clock size={22} className="text-navy" />
            <h3 className="text-base font-bold text-ink">3-Minute Morning Read</h3>
            <p className="text-xs text-muted leading-relaxed">
              Delivered at 7:00 AM WAT every weekday so you catch up on policy, markets, and national headlines over morning coffee.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6 space-y-2">
            <ShieldCheck size={22} className="text-navy" />
            <h3 className="text-base font-bold text-ink">Fact-Check First</h3>
            <p className="text-xs text-muted leading-relaxed">
              Every edition pairs top stories with verified data from primary agencies (CBN, NBS, OAGF) and viral claim audits.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-paper p-6 space-y-2">
            <CheckCircle size={22} className="text-navy" />
            <h3 className="text-base font-bold text-ink">100% Free &amp; Ad-Light</h3>
            <p className="text-xs text-muted leading-relaxed">
              Independent journalism funded cleanly through transparent brand sponsorships—no spam, unsubscribe in one click.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
