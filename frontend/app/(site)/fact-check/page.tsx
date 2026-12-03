import { client }             from '@/lib/sanity/client'
import { allFactChecksQuery } from '@/lib/sanity/queries'
import { FactCheckCard }      from '@/components/FactCheckCard'
import { SectionMasthead }    from '@/components/SectionMasthead'
import { NewsletterStrip }    from '@/components/NewsletterStrip'
import { claimReviewSchema }  from '@/lib/schema'
import type { Metadata }      from 'next'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Fact Check',
  description: 'The Platform fact-check team verifies claims made by politicians, officials and public figures in Nigeria.',
  alternates: { canonical: '/fact-check' },
}

export default async function FactCheckPage() {
  const checks = await client.fetch(allFactChecksQuery)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://theplatformng.com'

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 pt-5 pb-10">
        {checks && checks.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(checks.slice(0, 10).map((c: any) => claimReviewSchema(c, siteUrl))),
            }}
          />
        )}

        <SectionMasthead
          eyebrow="Verification Desk"
          title="Fact Check"
          description="Our team investigates claims made by politicians, officials, institutions, and viral posts. Every claim is rated using transparent methodology and primary evidence."
          activeSlug="fact-check"
          countLabel={`${checks.length} ${checks.length === 1 ? 'fact check' : 'fact checks'}`}
        />

        {/* Verdict legend */}
        <div className="flex flex-wrap gap-2.5 mb-8">
          {[
            { label: 'True',         color: 'bg-green-50  text-green-800  border-green-200' },
            { label: 'Partly True',  color: 'bg-amber-50  text-amber-800  border-amber-200' },
            { label: 'False',        color: 'bg-red-50    text-red-800    border-red-200' },
            { label: 'Misleading',   color: 'bg-orange-50 text-orange-800 border-orange-200' },
            { label: 'Unverifiable', color: 'bg-gray-50   text-gray-700   border-gray-200' },
          ].map(v => (
            <span key={v.label} className={`text-xs font-bold px-3 py-1 rounded border ${v.color}`}>
              {v.label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {checks.map((check: any) => (
            <FactCheckCard key={check._id} check={check} />
          ))}
        </div>

        {checks.length === 0 && (
          <p className="text-center text-muted py-24">No fact checks published yet.</p>
        )}
      </div>

      <NewsletterStrip variant="full" />
    </div>
  )
}
