import './fold-mark.css'

export function BrandMark({ loading = false, active = false }: { loading?: boolean; active?: boolean }) {
  return (
    <svg className={loading ? 'generative-loading-mark folded-map' : 'generative-brand-mark folded-map'}
      viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="none"
      strokeLinecap="round" strokeLinejoin="round" data-drawing={active || undefined}>
      <path stroke="currentColor" strokeWidth="4.8" d="M21 79.5 L21 29.5 L40.4 19 L59.6 29.5 L79 19 L79 69 L59.6 79.5 L40.4 69 Z M40.4 19 V69 M59.6 29.5 V79.5" />
      <path className="fold-road" stroke="var(--fold-accent)" strokeWidth="4.4" pathLength="1" d="M21 62 Q32 58 37 48 Q43 35 51 41 Q59 48 69 47" />
      <circle cx="69" cy="47" r="5.35" fill="var(--fold-accent)" />
    </svg>
  )
}

export default function GenerativeLoading({ active }: { active: boolean }) {
  return <BrandMark loading active={active} />
}
