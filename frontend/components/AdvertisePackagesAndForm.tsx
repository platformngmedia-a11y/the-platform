'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { AdvertiseInquiryForm } from './AdvertiseInquiryForm'

const packages = [
  {
    name: 'Starter',
    price: 'Custom',
    description: 'Ideal for emerging Nigerian brands and product launches.',
    features: [
      '1 Sponsored / Partner Article',
      'Social media promotion (Facebook, Instagram, X)',
      '2-week sidebar placement',
      'Post-campaign analytics summary',
    ],
  },
  {
    name: 'Professional',
    price: 'Custom',
    featured: true,
    description: 'Built for established brands seeking sustained authority.',
    features: [
      'Premium homepage & article ad placements',
      'The Briefing 7:00 AM newsletter sponsorship',
      '4-week multi-format campaign',
      'Detailed click, reach & open-rate reporting',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'Tailored campaigns for banks, telecoms, NGOs & agencies.',
    features: [
      'Custom campaign design & category takeover',
      'Multi-channel editorial + newsletter integration',
      'Dedicated commercial account support',
      'Full GA4-verified analytics suite',
    ],
  },
]

export function AdvertisePackagesAndForm() {
  const [selectedTier, setSelectedTier] = useState('Professional')

  const handleSelect = (tier: string) => {
    setSelectedTier(tier)
    const el = document.getElementById('inquiry')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <section id="packages" className="max-w-6xl mx-auto px-4 py-14 scroll-mt-20">
        <h2 className="font-serif text-3xl font-black text-ink mb-3 text-center">
          Advertising Packages
        </h2>
        <p className="text-center text-muted mb-10 max-w-2xl mx-auto text-sm sm:text-base">
          Every package is customizable around your campaign goals. Select a tier to pre-fill your brief below.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.name}
              className={`rounded-2xl border-2 p-7 flex flex-col justify-between transition-colors ${
                pkg.featured
                  ? 'border-navy bg-navy/5 dark:bg-white/5'
                  : 'border-line bg-white dark:bg-neutral-950'
              }`}
            >
              <div>
                {pkg.featured && (
                  <span className="inline-block mb-3 px-2.5 py-0.5 rounded-full bg-gold text-[#111111] text-xs font-extrabold uppercase tracking-wider">
                    Most Popular
                  </span>
                )}
                <h3 className="text-2xl font-bold text-ink mb-1">{pkg.name}</h3>
                <p className="text-navy font-extrabold text-lg mb-3">{pkg.price}</p>
                <p className="text-muted text-sm mb-6 leading-relaxed">{pkg.description}</p>
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-ink">
                      <Check size={16} className="text-navy shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleSelect(pkg.name)}
                className={`w-full px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  pkg.featured
                    ? 'bg-navy text-white hover:bg-navy-dark'
                    : 'bg-paper border border-line text-ink hover:border-navy hover:text-navy'
                }`}
              >
                Get Started with {pkg.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section id="inquiry" className="max-w-3xl mx-auto px-4 pb-16 scroll-mt-24">
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl font-black text-ink">Request a Rate Card or Book a Slot</h2>
          <p className="text-sm text-muted mt-2">
            Submit your campaign brief and our commercial desk will respond within 1 business day.
          </p>
        </div>
        <AdvertiseInquiryForm selectedTier={selectedTier} />
      </section>
    </>
  )
}
