import './WirdMushafMark.css'

type MarkSize = 'brand' | 'hero' | 'loader'

export function WirdMushafMark({ size = 'hero' }: { size?: MarkSize }) {
  return (
    <span className={`wird-mushaf-mark wird-mushaf-mark--${size}`} aria-hidden="true">
      <svg viewBox="0 0 120 96" width="100%" height="100%" focusable="false" role="presentation">
        <path className="wird-mushaf-cover" fill="#104638" stroke="#c6a56b" strokeWidth="3" d="M10 22 Q36 9 60 23 Q84 9 110 22 L110 82 Q84 68 60 83 Q36 68 10 82 Z" />
        <path className="wird-mushaf-page wird-mushaf-page--left" fill="#f8f5e9" stroke="#c6a56b" strokeWidth="1.4" d="M17 27 Q39 17 57 29 L57 75 Q37 64 17 75 Z" />
        <path className="wird-mushaf-page wird-mushaf-page--right" fill="#f8f5e9" stroke="#c6a56b" strokeWidth="1.4" d="M63 29 Q81 17 103 27 L103 75 Q83 64 63 75 Z" />
        <path className="wird-mushaf-page-line" d="M60 25 V81" />
        <path className="wird-mushaf-spine" fill="none" stroke="#c6a56b" strokeWidth="2.2" d="M60 19 Q57 49 60 87" />
        <path className="wird-mushaf-ornament" fill="none" stroke="#c6a56b" strokeWidth="1.15" d="M27 37 Q39 31 49 37 M27 45 Q39 39 49 45 M71 37 Q81 31 93 37 M71 45 Q81 39 93 45" />
        <path className="wird-mushaf-base" fill="none" stroke="#c6a56b" strokeWidth="2" d="M8 86 Q34 75 60 88 Q86 75 112 86" />
        <path className="wird-mushaf-bookmark" fill="#d4b77d" stroke="#8d6b3f" strokeWidth=".8" d="M91 16 L98 13 L98 31 L94.5 27 L91 31 Z" />
      </svg>
    </span>
  )
}

export function WirdMushafLoader({ label, compact = false }: { label: string; compact?: boolean }) {
  return (
    <div className={compact ? 'wird-mushaf-loader is-compact' : 'wird-mushaf-loader'} style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }} role="status" aria-live="polite">
      <WirdMushafMark size="loader" />
      <span className="wird-mushaf-loader-label">{label}</span>
      <span className="wird-mushaf-loader-dots" aria-hidden="true">…</span>
    </div>
  )
}
