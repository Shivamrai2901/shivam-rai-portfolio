import { useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Check, Cloud, Code2, Copy, Database, GraduationCap, Layers, Mail, Phone, Workflow } from 'lucide-react'
import { CERTS, EDUCATION, EXPERIENCE, FEATURED, MARQUEE, PROFILE, PROJECTS, SKILLS } from '../lib/data'
import { GithubIcon, KaggleIcon, LinkedinIcon, Reveal, SectionHead, TiltCard } from './ui'

/* ---------------- About ---------------- */
export function About() {
  return (
    <section id="about" className="section container">
      <SectionHead title="About">Data that arrives on time, clean and trusted.</SectionHead>
      <div className="about-grid">
        <Reveal className="about-text">
          <p>{PROFILE.summary}</p>
          <p>
            Day to day I design schemas, write the Python and SQL that move data between APIs, PostgreSQL and MongoDB,
            and wire it all up with Docker and GitHub Actions so it ships safely. On the side I’m building a
            medallion-architecture pipeline on Azure, because the best way to learn a lakehouse is to run one.
          </p>
          <div className="edu-card">
            <GraduationCap size={22} />
            <div>
              <strong>{EDUCATION.degree}</strong>
              <span>{EDUCATION.school}</span>
              <span>{EDUCATION.period}</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <TiltCard className="code-card" max={6}>
            <div className="code-top">
              <span className="code-file">shivam.py</span>
            </div>
            <pre>
              <code>
                <span className="c-kw">from</span> engineers <span className="c-kw">import</span> DataEngineer{'\n\n'}
                shivam = <span className="c-fn">DataEngineer</span>({'\n'}
                {'    '}role=<span className="c-str">"Data Engineer @ Cling Infotech"</span>,{'\n'}
                {'    '}stack=[<span className="c-str">"Python"</span>, <span className="c-str">"SQL"</span>, <span className="c-str">"PySpark"</span>],{'\n'}
                {'    '}cloud=[<span className="c-str">"AWS"</span>, <span className="c-str">"Azure"</span>, <span className="c-str">"Fabric"</span>],{'\n'}
                {'    '}certified=[<span className="c-str">"DP-700"</span>, <span className="c-str">"AZ-900"</span>],{'\n'}
                {'    '}based_in=<span className="c-str">"Delhi, IN"</span>,{'\n'}
                ){'\n\n'}
                <span className="c-com"># raw → trusted, every single day</span>{'\n'}
                shivam.<span className="c-fn">build</span>(layers=[<span className="c-str">"bronze"</span>, <span className="c-str">"silver"</span>, <span className="c-str">"gold"</span>]){'\n'}
                <span className="c-com">&gt;&gt;&gt; bronze, silver, gold: built</span>
                <span className="caret" />
              </code>
            </pre>
          </TiltCard>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------- Skills ---------------- */
const SKILL_ICONS = { code: Code2, workflow: Workflow, cloud: Cloud, database: Database, layers: Layers }

export function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHead title="Skills">
          The stack I build with, from ingestion scripts to orchestrated lakehouses.
        </SectionHead>
        <div className="skills-grid">
          {SKILLS.map((s, i) => {
            const Icon = SKILL_ICONS[s.icon]
            return (
              <Reveal key={s.title} delay={i * 0.07} className={`skill-cell ${i === 1 ? 'wide' : ''}`}>
                <TiltCard className="card skill-card">
                  <div className="skill-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{s.title}</h3>
                  <ul className="chips">
                    {s.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>
              {m} <i>✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Experience ---------------- */
export function Experience() {
  return (
    <section id="experience" className="section container">
      <SectionHead title="Experience">Where I’ve shipped.</SectionHead>
      <ol className="timeline">
        <motion.span
          className="timeline-line"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        />
        {EXPERIENCE.map((job, i) => (
          <Reveal as="li" key={job.company} delay={i * 0.08} className="timeline-item">
            <span className={`timeline-dot ${job.current ? 'live' : ''}`} />
            <div className="card job-card">
              <div className="job-head">
                <div>
                  <h3>{job.role}</h3>
                  <p className="job-company">{job.company}</p>
                </div>
                <span className={`job-period ${job.current ? 'now' : ''}`}>
                  {job.period}
                </span>
              </div>
              <ul className="job-points">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <ul className="chips small">
                {job.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

/* ---------------- Projects ---------------- */
function PipelineFlow() {
  return (
    <div className="flow" aria-label="Pipeline: AMFI NAV to Data Factory to Bronze, Silver, Gold layers to Azure SQL">
      {FEATURED.flow.map((n, i) => (
        <div className="flow-step" key={n.label}>
          <motion.div
            className={`flow-node n${i}`}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 * i, duration: 0.5 }}
          >
            <strong>{n.label}</strong>
            <span>{n.sub}</span>
          </motion.div>
          {i < FEATURED.flow.length - 1 && <span className="flow-link" style={{ animationDelay: `${i * 0.25}s` }} />}
        </div>
      ))}
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="section container">
      <SectionHead title="Projects">
        A mix of production work and personal builds across data engineering, ML and BI.
      </SectionHead>

      <Reveal>
        <TiltCard className="card featured" max={3}>
          <div className="featured-head">
            <div>
              <span className="badge">{FEATURED.status}</span>
              <h3>{FEATURED.title}</h3>
            </div>
            <ul className="chips small">
              {FEATURED.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <PipelineFlow />
          <ul className="featured-points">
            {FEATURED.points.map((p) => (
              <li key={p}>
                <Check size={16} /> {p}
              </li>
            ))}
          </ul>
        </TiltCard>
      </Reveal>

      <div className="projects-grid">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.1}>
            <TiltCard className="card project-card">
              <div className="project-metric">
                <strong>{p.metric.value}</strong>
                <span>{p.metric.label}</span>
              </div>
              <h3>{p.title}</h3>
              {p.points.map((pt) => (
                <p key={pt}>{pt}</p>
              ))}
              <ul className="chips small">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <Reveal className="more-link">
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
          <GithubIcon /> More on GitHub
        </a>
      </Reveal>
    </section>
  )
}

/* ---------------- Certifications ---------------- */
export function Certifications() {
  return (
    <section id="certs" className="section container">
      <SectionHead title="Certifications" />
      <div className="certs-grid">
        {CERTS.map((c, i) => (
          <Reveal key={c.name} delay={i * 0.06}>
            <TiltCard className={`card cert-card ${c.highlight ? 'highlight' : ''}`}>
              <Award size={22} />
              <div>
                {c.code && <span className="cert-code">{c.code}</span>}
                <h3>{c.name}</h3>
                <span className="cert-issuer">{c.issuer}</span>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------------- Contact ---------------- */
export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <section id="contact" className="section container contact">
      <Reveal className="contact-card card">
        <h2 className="contact-title">Contact</h2>
        <p className="section-lede">
          Let’s build something data-driven. I’m open to data engineering roles and interesting pipeline problems,
          and email is the fastest way to reach me.
        </p>
        <div className="contact-actions">
          <a href={`mailto:${PROFILE.email}`} className="btn btn-accent btn-lg">
            <Mail size={18} /> {PROFILE.email}
          </a>
          <button className="btn btn-ghost btn-lg" onClick={copy}>
            {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied!' : 'Copy email'}
          </button>
        </div>
        <div className="contact-links">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            <LinkedinIcon /> LinkedIn
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            <GithubIcon /> GitHub
          </a>
          <a href={PROFILE.kaggle} target="_blank" rel="noreferrer">
            <KaggleIcon /> Kaggle
          </a>
          <a href={`tel:${PROFILE.phone.replace(/-/g, '')}`}>
            <Phone size={18} /> {PROFILE.phone}
          </a>
        </div>
      </Reveal>
      <footer className="footer">
        <span>© {new Date().getFullYear()} Shivam Rai</span>
        <span>Built with React, Three.js &amp; a lot of SQL.</span>
      </footer>
    </section>
  )
}
