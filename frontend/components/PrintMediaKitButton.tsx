'use client'

import { Printer } from 'lucide-react'

export function PrintMediaKitButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy text-white text-xs font-bold hover:bg-navy-dark transition-colors print:hidden"
    >
      <Printer size={14} />
      Download / Print PDF
    </button>
  )
}
