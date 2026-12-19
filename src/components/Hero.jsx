import { useState } from 'react'
import { ArrowRight, BadgeCheck, Check, Copy, Download } from 'lucide-react'
import { PROFILE } from '../lib/data'
import Showcase from './Showcase'

function CopyEmail() {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }
  return (
    <div className="cmd">
      <a className="cmd-text" href={`mailto:${PROFILE.email}`}>
        <span className="cmd-dollar" aria-hidden="true">$</span> {PROFILE.email}
      </a>
      <button className="cmd-copy" type="button" onClick={copy} aria-label={done ? 'Email copied' : 'Copy email address'}>
        {done ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <span className="sr-only" aria-live="polite">{done ? 'Email copied' : ''}</span>
    </div>
  )
}


export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-sky" aria-hidden="true">
        <span className="halo" />
        <span className="halo halo-2" />
        <span className="flare" />
      </div>
      <div className="hero-inner">
        <a className="badge" href="#certs">
          <span className="badge-mark"><BadgeCheck size={16} aria-hidden="true" /></span>
          <span><b>DP-700</b> Fabric Data Engineer</span>
          <ArrowRight size={14} aria-hidden="true" />
        </a>
        <h1 className="hero-title">
          <span className="line">Data pipelines that</span>{' '}
          <span className="line">hold up in production</span>
        </h1>
        <p className="hero-lede">
          I’m Shivam Rai, a data engineer in Delhi building ETL pipelines and lakehouses on Azure and AWS.
        </p>
        <div className="hero-actions">
          <CopyEmail />
          <a className="btn btn-white" href={PROFILE.resume} download>
            <span>Download résumé</span>
            <Download size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <Showcase />
      <div id="hero-end" aria-hidden="true" />
    </section>
  )
}
