import { CERTS, EDUCATION, EXPERIENCE, FEATURED, PROJECTS, SKILLS } from './data'

// Everything that floats in the room. Order = order around the ring, mixed so neighbours differ.
export const KINDS = [
  ['all', 'All'],
  ['project', 'Projects'],
  ['experience', 'Experience'],
  ['cert', 'Certifications'],
  ['skill', 'Skills'],
]
export const KIND_LABEL = { project: 'Project', experience: 'Experience', cert: 'Certification', skill: 'Skills', education: 'Education' }

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const projects = [
  {
    id: 'p-' + slug(FEATURED.title), kind: 'project', title: FEATURED.title, sub: FEATURED.status,
    face: { type: 'flow', steps: ['Bronze', 'Silver', 'Gold'] },
    points: FEATURED.points, tags: FEATURED.stack, flow: FEATURED.flow,
  },
  ...PROJECTS.map((p) => ({
    id: 'p-' + slug(p.title), kind: 'project', title: p.title, sub: p.stack.slice(0, 3).join(' · '),
    face: { type: 'metric', value: p.metric.value, label: p.metric.label },
    points: p.points, tags: p.stack,
  })),
]
const jobs = EXPERIENCE.map((j) => ({
  id: 'x-' + slug(j.company), kind: 'experience', title: j.company, sub: j.role,
  face: { type: 'job', period: j.period, current: !!j.current },
  points: j.points, tags: j.tags, period: j.period,
}))
const certs = CERTS.map((c) => ({
  id: 'c-' + slug(c.name), kind: 'cert', title: c.name, sub: c.issuer,
  face: { type: 'cert', code: c.code, highlight: !!c.highlight },
}))
const skills = SKILLS.map((s) => ({
  id: 's-' + slug(s.title), kind: 'skill', title: s.title, sub: `${s.items.length} tools`,
  face: { type: 'skills', items: s.items.slice(0, 4) },
  tags: s.items,
}))
const education = {
  id: 'e-degree', kind: 'education', title: EDUCATION.degree, sub: EDUCATION.school,
  face: { type: 'job', period: EDUCATION.period }, period: EDUCATION.period,
}

// interleave the groups so the ring reads as a mix, with the strongest pieces near the front
function interleave(...groups) {
  const out = []
  const max = Math.max(...groups.map((g) => g.length))
  for (let i = 0; i < max; i++) for (const g of groups) if (g[i]) out.push(g[i])
  return out
}
export const ITEMS = interleave(projects, jobs, certs, skills, [education])
