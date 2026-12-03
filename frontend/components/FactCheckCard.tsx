import { CheckCircle, XCircle, AlertTriangle, HelpCircle, MinusCircle } from 'lucide-react'

const verdictConfig: Record<string, {
  label: string; Icon: any; bg: string; text: string; border: string
}> = {
  'true':         { label: 'True',         Icon: CheckCircle,   bg: 'bg-green-50',  text: 'text-green-800',  border: 'border-green-200' },
  'partly-true':  { label: 'Partly True',  Icon: MinusCircle,   bg: 'bg-amber-50',  text: 'text-amber-800',  border: 'border-amber-200' },
  'false':        { label: 'False',        Icon: XCircle,       bg: 'bg-red-50',    text: 'text-red-800',    border: 'border-red-200' },
  'misleading':   { label: 'Misleading',   Icon: AlertTriangle, bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200' },
  'unverifiable': { label: 'Unverifiable', Icon: HelpCircle,    bg: 'bg-gray-50',   text: 'text-gray-700',   border: 'border-gray-200' },
}

export function FactCheckCard({ check, compact = false }: { check: any; compact?: boolean }) {
  const c    = verdictConfig[check.verdict] ?? verdictConfig['unverifiable']
  const { Icon } = c
  const href = `/fact-check/${check.slug.current}`

  if (compact) {
    return (
      <a href={href} className={`block rounded-xl border p-4 hover:shadow-sm transition-shadow ${c.bg} ${c.border}`}>
        <div className={`flex items-center gap-2 text-xs font-bold mb-2 ${c.text}`}>
          <Icon size={14} />
          Verdict: {c.label}
        </div>
        <p className="text-sm font-semibold text-gray-900 line-clamp-2">&ldquo;{check.claim}&rdquo;</p>
        {check.claimant && (
          <p className="text-xs text-gray-700 mt-1">— {check.claimant}</p>
        )}
      </a>
    )
  }

  return (
    <a href={href} className="group block relative overflow-hidden bg-gradient-to-br from-navy/[0.05] via-paper to-gold/[0.08] dark:from-navy/30 dark:via-neutral-900 dark:to-gold/10 border border-line rounded-2xl p-6 hover:border-navy/40 hover:shadow-sm transition-all">
      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-gold" />
      <div className="flex items-start justify-between gap-4 mb-3 pl-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-navy dark:text-gold">
            Fact Check Verdict
          </span>
          <p className="font-serif text-lg sm:text-xl font-bold text-ink mt-1.5 leading-snug group-hover:text-navy transition-colors">
            &ldquo;{check.claim}&rdquo;
          </p>
          {check.claimant && (
            <p className="text-xs text-muted mt-1.5">Claimed by: <span className="font-semibold text-ink">{check.claimant}</span></p>
          )}
        </div>
        <div className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl border shadow-xs ${c.bg} ${c.text} ${c.border}`}>
          <Icon size={16} />
          <span className="text-xs font-extrabold whitespace-nowrap">{c.label}</span>
        </div>
      </div>
      {check.summary && (
        <p className="text-sm text-muted leading-relaxed line-clamp-2 pl-2">{check.summary}</p>
      )}
      <p className="text-xs text-navy font-bold mt-4 pl-2 group-hover:underline">Read full verification →</p>
    </a>
  )
}
