import { useEffect, useMemo, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { PROFILE, STORY } from '../lib/data'
import { onScroll, REDUCED } from '../lib/scroll'

// A paragraph whose words light up one by one as it scrolls through the screen.
export default function Story() {
  const box = useRef(null)
  const words = useMemo(() => {
    const out = []
    STORY.parts.forEach(([text, em]) => {
      if (text === '@avatar') out.push({ avatar: true, em })
      else text.split(' ').forEach((w) => out.push({ w, em }))
    })
    return out
  }, [])

  useEffect(() => {
    const spans = [...box.current.querySelectorAll('.sw')]
    if (REDUCED) {
      spans.forEach((s) => s.classList.add('lit'))
      return
    }
    let last = -1
    return onScroll((y, vh) => {
      const r = box.current.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.25)))
      const n = Math.round(p * spans.length)
      if (n === last) return
      for (let i = 0; i < spans.length; i++) spans[i].classList.toggle('lit', i < n)
      last = n
    })
  }, [])

  return (
    <section className="story" aria-labelledby="story-h">
      <h2 id="story-h" className="story-lead">{STORY.lead}</h2>
      <p className="story-text" ref={box}>
        {words.map((t, i) =>
          t.avatar ? (
            <span key={i} className="sw sw-avatar em" aria-hidden="true">
              <span className="avatar"><span>SR</span></span>
            </span>
          ) : (
            <span key={i} className={`sw ${t.em ? 'em' : ''}`}>
              {t.w}{' '}
            </span>
          )
        )}
      </p>
      <div className="story-row">
        <span className="line" aria-hidden="true" />
        <a className="hello" href={`mailto:${PROFILE.email}`}>
          <span className="avatar avatar-sm" aria-hidden="true"><span>SR</span></span>
          <span className="tag tag-lav">Say hi</span>
          <span className="hello-mail">{PROFILE.email}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </a>
        <span className="line" aria-hidden="true" />
      </div>
    </section>
  )
}
