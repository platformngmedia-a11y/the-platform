import { NextResponse } from 'next/server'

interface AdvertisePayload {
  company: string
  name: string
  email: string
  packageTier: string
  format: string
  budget?: string
  message?: string
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<AdvertisePayload>
    const company = (body.company || '').trim()
    const name = (body.name || '').trim()
    const email = (body.email || '').trim()
    const packageTier = (body.packageTier || 'Professional').trim()
    const format = (body.format || 'Sponsored Article').trim()
    const budget = (body.budget || 'Not specified').trim()
    const message = (body.message || '').trim()

    if (!company || !name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please provide your company name, contact name, and a valid email address.' },
        { status: 400 }
      )
    }

    const recipient = process.env.ADVERTISE_TO_EMAIL || 'hello@theplatformng.com'
    const subject = `Advertising Inquiry (${packageTier}) — ${company}`
    const plainText = [
      `New Advertising Inquiry via theplatformng.com`,
      ``,
      `Company / Brand: ${company}`,
      `Contact Name: ${name}`,
      `Work Email: ${email}`,
      `Package Tier: ${packageTier}`,
      `Preferred Format: ${format}`,
      `Estimated Budget: ${budget}`,
      ``,
      `Campaign Brief:`,
      message || '(No additional notes provided)',
    ].join('\n')

    const mailtoFallback = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainText)}`

    const brevoKey = process.env.BREVO_API_KEY
    let emailed = false

    if (brevoKey) {
      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            sender: { name: 'The Platform Commercial Desk', email: recipient },
            to: [{ email: recipient, name: 'The Platform Advertising' }],
            replyTo: { email, name },
            subject,
            textContent: plainText,
          }),
        })
        if (res.ok) {
          emailed = true
        } else {
          console.error('[ADVERTISE] Brevo send failed:', res.status, await res.text().catch(() => ''))
        }
      } catch (err) {
        console.error('[ADVERTISE] Brevo request error:', (err as Error)?.message)
      }
    }

    console.log('[ADVERTISE_INQUIRY]', JSON.stringify({ company, name, email, packageTier, format, budget, emailed }))

    return NextResponse.json({
      success: true,
      emailed,
      mailtoFallback,
    })
  } catch (err) {
    console.error('[ADVERTISE] Unexpected error:', err)
    return NextResponse.json({ error: 'Unable to submit inquiry right now.' }, { status: 500 })
  }
}
