import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  certifications,
  experience,
  pages,
  profile,
  projects,
  proof,
  skillGroups,
} from '../src/data/site.js'

const root = process.cwd()
const dist = path.join(root, 'dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js')
const { render } = await import(pathToFileURL(serverEntry).href)

const routes = [
  { url: '/', file: 'index.html', meta: pages.home },
  { url: '/labs', file: 'labs.html', meta: pages.labs },
  { url: '/resume', file: 'resume.html', meta: pages.resume },
  { url: '/404', file: '404.html', meta: pages.notFound },
]

function fill(html, meta) {
  const canonical = meta.path === '/404'
    ? `${profile.site}/404`
    : new URL(meta.path, profile.site).href
  return html
    .split('__TITLE__').join(escapeAttr(meta.title))
    .split('__DESCRIPTION__').join(escapeAttr(meta.description))
    .split('__CANONICAL__').join(escapeAttr(canonical))
}

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
}

if (!template.includes('<!--app-html-->')) {
  throw new Error('Built index.html is missing the <!--app-html--> marker')
}

const written = []
for (const route of routes) {
  const appHtml = render(route.url)
  const html = fill(template, route.meta).replace('<!--app-html-->', appHtml)
  const file = path.join(dist, route.file)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  written.push({ ...route, html, file })
}

const forbidden = [
  '\u2014',
  '\u2013',
  'following departure',
  'HIPAA',
  'HITRUST',
  'ARC-AMPE',
  'security questionnaire',
  'Mave',
  'Qualys',
  'VMDR',
  'OracleRecon',
  'MFA enforcement',
  'Azure AD',
  'KPI',
  'Designed the connector setup workflow so engineers had a documented, repeatable process for configuring client integrations.',
  'ISO 27001 Lead Auditor (in progress)',
  'ISO 27001 Lead Auditor is in progress',
  'ISO/IEC 42001:2023 Lead Auditor, Mastermind Assurance, in progress',
  'M.S. in Cybersecurity, Maryville University',
  '(501) 749-4031',
  '5017494031',
  'gitlab.com',
  'Six Rego policies',
  '6 Rego policies',
  '100 findings',
  '1099',
  'healthcare',
]
const requiredEverywhere = [
  profile.headline,
  profile.email,
  'GRC Assurance Engine',
  'Compliance Pipeline Case Study',
  'NIST 800-53 SSP in OSCAL',
  'https://grc-assurance.davidoneal.dev/',
  'labs.davidoneal.dev',
]

const labs = written.find((item) => item.url === '/labs').html
const home = written.find((item) => item.url === '/').html
const resume = written.find((item) => item.url === '/resume').html

function visibleText(html) {
  return html
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
}

function assertIncludes(html, needles, label) {
  const text = visibleText(html)
  const missing = needles.filter((needle) => !text.includes(needle))
  if (missing.length) {
    throw new Error(`${label} is missing:\n${missing.join('\n')}`)
  }
}

for (const page of written) {
  for (const word of forbidden) {
    if (page.html.includes(word)) {
      throw new Error(`${page.url} contains forbidden text: ${word}`)
    }
  }
  assertIncludes(page.html, requiredEverywhere, page.url)
}

assertIncludes(home, [
  'Open to GRC and Cybersecurity Consultant positions',
  'Try the live demo',
  'Email me',
  'Map controls',
  'Automate evidence',
  'Explain findings',
  'Auditor gets:',
  "Arkansas Children's Hospital",
  'ISO/IEC 27001:2022 Lead Auditor Certificate of Competency',
  'ControlRecon labs',
  'a bank that followed SOC 2',
  '3 frameworks cover vendor and AI tool risk reviews',
  'draft ISO 27001 and ISO 42001 mappings',
  'SHA-256 hash chain',
  'The live demo uses synthetic data only.',
  '3 Rego policies, with 6 of 6 tests passing',
  '21 NIST 800-53 controls are documented in machine-readable OSCAL 1.2.1',
  '2 documents validated by compliance-trestle',
  'a traceable record of every decision.',
  'timestamped evidence on demand.',
  'a plan that can be checked automatically.',
], 'home')

assertIncludes(labs, [
  ...projects.map((project) => project.name),
  ...proof.map((item) => item.url),
  ...experience.map((job) => job.company),
  ...certifications.map((cert) => cert.name),
  ...skillGroups.flatMap((group) => group.items),
  '40% AT RISK',
  '78% NEEDS IMPROVEMENT',
  '83% GOOD',
  'used PDQ Deploy for patch deployment',
  'deployed patches with PDQ Connect',
  'working findings in Tenable.io and Nessus',
  'PDQ Deploy, Patch Manager Plus, and WSUS',
  'United States, Remote',
  'Little Rock, Arkansas, On-site',
  'Microsoft Entra ID',
  'biomedical equipment',
  'ControlRecon labs',
  'Hack Smarter Labs',
  'May 2025',
  'August 2023',
  'August 2024',
  'April 2024',
  'XM Cyber Exposure Management Certification',
  'Cum Laude',
  'Microsoft Sentinel and CrowdStrike',
  'Credential ID zheuvrftfu',
  'Issued July 2026, expires July 2027',
  'Issued November 2026, expires November 8, 2029',
  'Quarterly Business Reviews (QBRs)',
  'investigation and alert triage',
  'above 95% across 500+ endpoints',
  'ISO/IEC 42001:2023 Lead Auditor',
  'Issued November 2026',
  'https://www.credly.com/badges/17a29276-1b2d-4991-9e11-8421a6f81730/linked_in_profile',
  'Fellow of Management Systems Auditing',
  'Issued November 24, 2026',
  '3 frameworks cover vendor and AI tool risk reviews',
  'AU-3 is Terraform logging, with no Rego policy',
  '457 active findings across 7 SOC 2 criteria',
  '5-sheet Excel workbook',
  '2 documents validated by compliance-trestle',
  '40% AT RISK to 78% NEEDS IMPROVEMENT after the Terraform baseline',
  'about 3.5 seconds',
  '67% MFA compliance',
  'https://www.credly.com/badges/55587026-f37a-4274-b73e-4cb3de992236/linked_in_profile',
  'ASM Vulnerability Management and Patching (TryHackMe room)',
  'https://tryhackme.com/jr/asmvmpatching',
  'I built this free, hands-on TryHackMe room where you play a vulnerability analyst at a made-up company.',
  'It runs on 3 CSV files, no VM needed, and I wrote a Python answer checker to verify the scoring.',
  'The room is private and shared by link.',
  '7 tasks and 12 questions',
  'check_answers.py',
  'a scored finding list and a short client update.',
], 'labs')

assertIncludes(resume, [
  'Independent GRC engineering work',
  '78% NEEDS IMPROVEMENT',
  '83% GOOD',
  '40% AT RISK',
  'ISO/IEC 27001:2022 Lead Auditor (Certificate of Competency)',
  'ISO/IEC 42001:2023 Lead Auditor',
  'Fellow of Management Systems Auditing',
  'https://www.credly.com/badges/17a29276-1b2d-4991-9e11-8421a6f81730/linked_in_profile',
  'https://www.credly.com/badges/55587026-f37a-4274-b73e-4cb3de992236/linked_in_profile',
  'Certificate of Competency earned through training and a skills-based exam.',
  'Issued November 2026',
  'XM Cyber Exposure Management Certification',
  'Introduction to Hacking Methodology',
  'Hack Smarter Labs',
  'May 2025',
  'GRC Assurance Engine',
  'Live demo',
  'MFA resets',
  'Cum Laude, University of Arkansas Grantham',
  'investigation and alert triage',
  'a bank that followed SOC 2',
  'Arkansas Children',
  'used PDQ Deploy for patch deployment',
  'deployed patches with PDQ Connect',
  'working findings in Tenable.io and Nessus',
  'PDQ Deploy, Patch Manager Plus, and WSUS',
  'United States, Remote',
  'Little Rock, Arkansas, On-site',
  'Microsoft Entra ID',
  'Quarterly Business Reviews (QBRs)',
], 'resume')

if (!fs.existsSync(path.join(dist, 'Profile.png'))) {
  throw new Error('dist/Profile.png is missing, so the Open Graph image would not resolve')
}

console.log(`Prerendered ${written.map((item) => item.file).join(', ')}`)
