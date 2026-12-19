import { ArrowUpRight, Briefcase, Check, Cloud, CodeXml, Database, GraduationCap, Layers, Mail, Workflow, Download, BadgeCheck, Users, Building2 } from 'lucide-react'
import { PROFILE, STATS, SKILLS, EXPERIENCE, CERTS, EDUCATION, FEATURED } from '../lib/data'
import { GithubIcon, LinkedinIcon, KaggleIcon } from './ui'

const STAT_ICONS = [Briefcase, Users, Building2, BadgeCheck]
const SKILL_ICONS = { code: CodeXml, workflow: Workflow, cloud: Cloud, database: Database, layers: Layers }

function Corners() {
  return (
    <span className="corners" aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )
}

// A burst of the header's sky that flares behind a section as it arrives.
function Burst() {
  return (
    <div className="burst" aria-hidden="true">
      <span className="burst-core" />
      <span className="burst-ring" />
      <span className="burst-flare" />
    </div>
  )
}

export function Glance() {
  return (
    <section className="section glance" aria-labelledby="glance-h">
      <Burst />
      <div className="rise">
      <h2 id="glance-h" className="small-head" data-reveal>At a glance</h2>
      <div className="grid-card stats" data-roll>
        {STATS.map((s, i) => {
          const Icon = STAT_ICONS[i]
          return (
            <div className="cell" key={s.label}>
              <span className="tile-icon"><Icon size={18} aria-hidden="true" /></span>
              <span className="stat-num">{s.value}</span>
              <span className="cell-text">{s.label}</span>
            </div>
          )
        })}
      </div>
      </div>
    </section>
  )
}

function ChecksVisual() {
  const rows = [
    ['nulls', 'No missing NAV values'],
    ['duplicates', 'One row per fund per day'],
    ['schema drift', 'Columns match the silver contract'],
    ['ci', 'Checks run in GitHub Actions'],
  ]
  return (
    <div className="ui-card">
      <div className="ui-head">
        <span>Silver layer checks</span>
        <span className="ui-tags"><span>bronze</span><span>silver</span><span>gold</span></span>
      </div>
      <ul className="ui-rows">
        {rows.map(([k, v]) => (
          <li key={k}>
            <span className="ui-what"><span className="mono">{k}</span><span>{v}</span></span>
            <span className="ok"><Check size={12} aria-hidden="true" />Passed</span>
          </li>
        ))}
      </ul>
      <div className="ui-foot"><span>Daily run</span><span className="ok-text">0 failed</span></div>
    </div>
  )
}

function FlowVisual() {
  return (
    <div className="ui-card">
      <div className="ui-head"><span>Medallion flow</span><span className="mono soft">adf</span></div>
      <ol className="flow">
        {FEATURED.flow.map((f, i) => (
          <li key={f.label} className={i === FEATURED.flow.length - 1 ? 'is-end' : ''}>
            <span className="flow-dot" aria-hidden="true" />
            <span className="flow-label">{f.label}</span>
            <span className="flow-sub">{f.sub}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function EtlVisual() {
  const src = [
    ['REST APIs', 'extract'],
    ['Files', 'parse'],
    ['Databases', 'query'],
  ]
  return (
    <div className="ui-card">
      <div className="ui-head"><span>Python ETL</span><span className="mono soft">validate, load</span></div>
      <ul className="ui-rows">
        {src.map(([a, b]) => (
          <li key={a}>
            <span className="ui-what"><span>{a}</span><span className="mono">{b}</span></span>
            <span className="arrow-to" aria-hidden="true">→</span>
          </li>
        ))}
      </ul>
      <div className="ui-foot ui-foot-split">
        <span className="dest"><Database size={14} aria-hidden="true" />PostgreSQL</span>
        <span className="dest"><Database size={14} aria-hidden="true" />MongoDB</span>
      </div>
    </div>
  )
}

const CRAFT = [
  {
    title: 'Medallion pipelines',
    text: 'Azure Data Factory pulls AMFI NAV data every day into ADLS Gen2. PySpark on Databricks moves it through bronze, silver and gold, and a star schema in Azure SQL serves the analysis.',
    tone: 'peach',
    Visual: FlowVisual,
  },
  {
    title: 'Checks before trust',
    text: 'Every run tests for nulls, duplicates and schema drift, and those tests run in GitHub Actions CI. Retries and failure alerts in Data Factory mean a bad day is noticed, not shipped.',
    tone: 'ember',
    Visual: ChecksVisual,
  },
  {
    title: 'ETL from messy sources',
    text: 'Python scripts that extract from REST APIs, files and databases, validate what they find and load it into PostgreSQL and MongoDB, with anomaly checks documented for QA.',
    tone: 'peach',
    Visual: EtlVisual,
  },
]

export function Craft() {
  return (
    <section className="section" aria-labelledby="craft-h">
      <Burst />
      <div className="rise">
      <h2 id="craft-h" className="big-head" data-reveal>How I build data systems</h2>
      <div className="splits">
        {CRAFT.map(({ title, text, tone, Visual }, i) => (
          <article className={`split ${i % 2 ? 'split-flip' : ''}`} key={title} data-roll>
            <div className={`visual visual-${tone}`}>
              <Corners />
              <span className="visual-glow" aria-hidden="true" />
              <Visual />
            </div>
            <div className="split-copy">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="exp-h">
      <Burst />
      <div className="rise">
      <div className="center-head" data-reveal>
        <h2 id="exp-h" className="big-head">Experience</h2>
        <p className="sub">Intern to engineer across three companies</p>
      </div>
      <ol className="jobs">
        {EXPERIENCE.map((j) => (
          <li className="job" key={j.company} data-roll>
            <div className="job-head">
              <div>
                <h3>{j.role}</h3>
                <p className="job-co">{j.company}</p>
              </div>
              <span className={`period ${j.current ? 'period-now' : ''}`}>{j.period}</span>
            </div>
            <ul className="job-points">
              {j.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <div className="tags">
              {j.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
            </div>
          </li>
        ))}
      </ol>
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section className="section" id="skills" aria-labelledby="skills-h">
      <Burst />
      <div className="rise">
      <div className="center-head" data-reveal>
        <h2 id="skills-h" className="big-head">Skills</h2>
        <p className="sub">Python, SQL and PySpark first, cloud and BI around them</p>
      </div>
      <div className="grid-card skills" data-roll>
        {SKILLS.map((g) => {
          const Icon = SKILL_ICONS[g.icon] || Layers
          return (
            <div className="cell" key={g.title}>
              <span className="tile-icon"><Icon size={18} aria-hidden="true" /></span>
              <h3 className="cell-title">{g.title}</h3>
              <p className="cell-text">{g.items.join(', ')}</p>
            </div>
          )
        })}
      </div>
      </div>
    </section>
  )
}

export function Certs() {
  return (
    <section className="section" id="certs" aria-labelledby="certs-h">
      <Burst />
      <div className="rise">
      <article className="split" data-roll>
        <div className="split-copy">
          <h2 id="certs-h">Certified on Fabric and Azure</h2>
          <p>
            Microsoft Fabric Data Engineer Associate and Azure Fundamentals, with Cisco and HackerRank
            certificates in Python, networking and SQL.
          </p>
          <div className="edu">
            <span className="tile-icon"><GraduationCap size={18} aria-hidden="true" /></span>
            <span>
              <b>{EDUCATION.degree}</b>
              <span className="edu-sub">{EDUCATION.school}, {EDUCATION.period}</span>
            </span>
          </div>
        </div>
        <div className="visual visual-ember">
          <Corners />
          <span className="visual-glow" aria-hidden="true" />
          <div className="ui-card">
            <div className="ui-head"><span>Certifications</span><span className="mono soft">{CERTS.length}</span></div>
            <ul className="ui-rows">
              {CERTS.map((c) => (
                <li key={c.name}>
                  <span className="ui-what"><span className="strong">{c.name}</span><span>{c.issuer}</span></span>
                  {c.code ? <span className={`code ${c.highlight ? 'code-hot' : ''}`}>{c.code}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
      </div>
    </section>
  )
}

export function Contact() {
  const links = [
    { href: PROFILE.linkedin, label: 'LinkedIn', Icon: LinkedinIcon },
    { href: PROFILE.github, label: 'GitHub', Icon: GithubIcon },
    { href: PROFILE.kaggle, label: 'Kaggle', Icon: KaggleIcon },
  ]
  return (
    <section className="section" id="contact" aria-labelledby="contact-h">
      <Burst />
      <div className="rise">
      <div className="dark-block" data-roll>
        <span className="dark-glow" aria-hidden="true" />
        <div className="dark-top">
          <span className="logo-tile" aria-hidden="true">SR</span>
          <span className="dark-name">Shivam Rai</span>
        </div>
        <div className="dark-row">
          <div>
            <h2 id="contact-h">Need a data engineer?</h2>
            <p>
              I’m based in {PROFILE.location} and open to data engineering work. Email is the fastest way to reach me.
            </p>
          </div>
          <div className="dark-actions">
            <a className="btn btn-cream" href={`mailto:${PROFILE.email}`}>
              <Mail size={16} aria-hidden="true" />
              <span>Email me</span>
            </a>
            <a className="btn btn-ghost" href={PROFILE.resume} download>
              <Download size={16} aria-hidden="true" />
              <span>Résumé</span>
            </a>
          </div>
        </div>
        <div className="link-grid">
          {links.map(({ href, label, Icon }) => (
            <a className="link-card" key={label} href={href} target="_blank" rel="noreferrer">
              <Icon width={20} height={20} />
              <span>{label}</span>
              <ArrowUpRight size={16} aria-hidden="true" className="link-arrow" />
            </a>
          ))}
        </div>
      </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Shivam Rai</span>
      <a href="#top">Back to top</a>
    </footer>
  )
}
