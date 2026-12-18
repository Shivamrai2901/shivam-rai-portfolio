import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, FileDown, MapPin } from 'lucide-react'
import { PROFILE, ROTATING, STATS } from '../lib/data'
import { scrollTo } from '../lib/scroll'
import { GithubIcon, KaggleIcon, LinkedinIcon } from './ui'

const ease = [0.16, 1, 0.3, 1]
const up = (d) => ({
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay: d, ease },
})

function Rotator() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="rotator">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          className="rotator-word"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          {ROTATING[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export default function Hero() {
  return (
    <section className="hero container" id="top">
      <div className="hero-copy">
        <motion.div className="status-pill" {...up(0.1)}>
          Open to data engineering roles
        </motion.div>

        <h1 className="hero-title">
          <span className="line">
            <motion.span {...up(0.2)}>Shivam</motion.span>
          </span>
          <span className="line">
            <motion.span {...up(0.32)}>
              Rai.
            </motion.span>
          </span>
        </h1>

        <motion.p className="hero-sub" {...up(0.45)}>
          Data Engineer who builds <Rotator />
        </motion.p>

        <motion.p className="hero-desc" {...up(0.55)}>
          I turn raw, messy data into reliable pipelines and production systems on <b>AWS</b>, <b>Azure</b> and{' '}
          <b>Microsoft Fabric</b>, from ingestion and validation to warehouses and CI/CD.
        </motion.p>

        <motion.div className="hero-ctas" {...up(0.65)}>
          <a href="#projects" className="btn btn-accent" onClick={(e) => (e.preventDefault(), scrollTo('#projects'))}>
            View my work
          </a>
          <a href={PROFILE.resume} className="btn btn-ghost" target="_blank" rel="noreferrer">
            <FileDown size={17} /> Download résumé
          </a>
        </motion.div>

        <motion.div className="hero-meta" {...up(0.75)}>
          <span className="meta-loc">
            <MapPin size={15} /> {PROFILE.location}
          </span>
          <span className="socials">
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <LinkedinIcon />
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <GithubIcon />
            </a>
            <a href={PROFILE.kaggle} target="_blank" rel="noreferrer" aria-label="Kaggle">
              <KaggleIcon />
            </a>
          </span>
        </motion.div>
      </div>

      <motion.ul className="stats" {...up(0.9)}>
        {STATS.map((s) => (
          <li key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </li>
        ))}
      </motion.ul>

      <button className="scroll-cue" onClick={() => scrollTo('#about')} aria-label="Scroll to about">
        <span>Scroll</span>
        <ArrowDown size={14} />
      </button>
    </section>
  )
}
