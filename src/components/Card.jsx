import { KIND_LABEL } from '../lib/items'

/* The face of one floating card. Each kind gets its own visual, built from the item's real data. */
function Visual({ face }) {
  switch (face.type) {
    case 'flow':
      return (
        <span className="fc-flow" aria-hidden="true">
          {face.steps.map((s) => (
            <span key={s} className={`tier-${s.toLowerCase()}`}>{s}</span>
          ))}
        </span>
      )
    case 'metric':
      return (
        <span className="fc-metric">
          <strong>{face.value}</strong>
          <span>{face.label}</span>
        </span>
      )
    case 'job':
      return (
        <span className="fc-period">
          {face.current && <span className="fc-now">Current</span>}
          {face.period}
        </span>
      )
    case 'cert':
      return <span className={`fc-code ${face.highlight ? 'hi' : ''}`}>{face.code || 'Certified'}</span>
    case 'skills':
      return (
        <span className="fc-chips" aria-hidden="true">
          {face.items.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </span>
      )
    default:
      return null
  }
}

export default function Card({ item }) {
  return (
    <span className="fc">
      <span className="fc-kind">{KIND_LABEL[item.kind]}</span>
      <Visual face={item.face} />
      <span className="fc-title">{item.title}</span>
      <span className="fc-sub">{item.sub}</span>
    </span>
  )
}
