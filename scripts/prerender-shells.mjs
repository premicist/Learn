// scripts/prerender-shells.mjs
// Generates static directory shells (dist/<route>/index.html) after `vite build`.
// This guarantees that:
// 1. Direct route requests on GitHub Pages return HTTP 200 OK instead of 404.
// 2. Social bots (Facebook, X, WhatsApp, Telegram, LinkedIn) get real Open Graph
//    titles, summaries, and images without running JavaScript.
// 3. React Router immediately takes over in the browser for client navigation.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import yaml from 'js-yaml'

const root = path.resolve(import.meta.dirname, '..')
const distDir = path.join(root, 'dist')
const contentDir = path.join(root, 'content')
const siteUrl = 'https://prempokhrel.com.np'

if (!existsSync(distDir)) {
  console.error('prerender-shells: dist directory not found. Run vite build first.')
  process.exit(1)
}

const templateHtml = readFileSync(path.join(distDir, 'index.html'), 'utf8')

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function injectMeta(html, { title, description, url, image, type = 'website' }) {
  let result = html
  const escapedTitle = escapeHtml(title)
  const escapedDesc = escapeHtml(description)
  const escapedUrl = escapeHtml(url)

  // Replace Title
  result = result.replace(
    /<title>.*?<\/title>/i,
    `<title>${escapedTitle}</title>`
  )

  // Replace Description
  result = result.replace(
    /<meta\s+name=["']description["']\s+content=["'].*?["']\s*\/?>/i,
    `<meta name="description" content="${escapedDesc}" />`
  )

  // Replace Open Graph Tags
  result = result.replace(
    /<meta\s+property=["']og:title["']\s+content=["'].*?["']\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  )
  result = result.replace(
    /<meta\s+property=["']og:description["']\s+content=["'].*?["']\s*\/?>/i,
    `<meta property="og:description" content="${escapedDesc}" />`
  )

  // Inject or update og:url
  if (result.includes('og:url')) {
    result = result.replace(
      /<meta\s+property=["']og:url["']\s+content=["'].*?["']\s*\/?>/i,
      `<meta property="og:url" content="${escapedUrl}" />`
    )
  } else {
    result = result.replace(
      '</head>',
      `  <meta property="og:url" content="${escapedUrl}" />\n  </head>`
    )
  }

  // Inject or update og:type
  result = result.replace(
    /<meta\s+property=["']og:type["']\s+content=["'].*?["']\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(type)}" />`
  )

  // Inject og:image if provided
  if (image) {
    const fullImageUrl = image.startsWith('http') ? image : `${siteUrl}${image}`
    result = result.replace(
      '</head>',
      `  <meta property="og:image" content="${escapeHtml(fullImageUrl)}" />\n  <meta name="twitter:image" content="${escapeHtml(fullImageUrl)}" />\n  </head>`
    )
  }

  // Inject canonical link
  result = result.replace(
    '</head>',
    `  <link rel="canonical" href="${escapedUrl}" />\n  </head>`
  )

  return result
}

function injectJsonLd(html, schemaObject) {
  const safeJson = JSON.stringify(schemaObject).replace(/</g, '\\u003c')
  return html.replace(
    '</head>',
    `  <script type="application/ld+json">${safeJson}</script>\n  </head>`,
  )
}

const subrouteTemplateHtml = templateHtml
  .replace(/\s*<style id="hero-critical-css">[\s\S]*?<\/style>/i, '')
  .replace(/<!--HERO_SHELL_START-->[\s\S]*?<!--HERO_SHELL_END-->/i, '')
  // Remove root homepage WebSite JSON-LD on sub-routes so each route owns its schema
  .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/i, '')

function writeShell(routePath, meta, jsonLd) {
  const cleanRoute = routePath.replace(/^\//, '').replace(/\/$/, '')
  if (!cleanRoute) return // Don't overwrite dist/index.html root

  const targetDir = path.join(distDir, cleanRoute)
  mkdirSync(targetDir, { recursive: true })

  let outputHtml = injectMeta(subrouteTemplateHtml, {
    ...meta,
    url: `${siteUrl}/${cleanRoute}`,
  })
  if (jsonLd) {
    outputHtml = injectJsonLd(outputHtml, jsonLd)
  }

  writeFileSync(path.join(targetDir, 'index.html'), outputHtml, 'utf8')
}

// 1. Process Notes
let shellCount = 0
const notesDir = path.join(contentDir, 'notes')
if (existsSync(notesDir)) {
  for (const file of readdirSync(notesDir).filter((f) => f.endsWith('.md'))) {
    const raw = readFileSync(path.join(notesDir, file), 'utf8')
    const { data } = matter(raw)
    const id = file.replace(/\.md$/, '')
    const noteTitle = data.title || id
    const noteDesc = data.summary || `Read comprehensive study notes on ${noteTitle}.`
    const noteUrl = `${siteUrl}/notes/${id}`
    const isNepali = id.includes('-nepali-')
    writeShell(
      `/notes/${id}`,
      {
        title: `${noteTitle} — Prem Pokhrel ECON`,
        description: noteDesc,
        image: data.image || '',
        type: 'article',
      },
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'LearningResource',
            name: noteTitle,
            description: noteDesc,
            url: noteUrl,
            inLanguage: isNepali ? 'ne' : 'en',
            educationalLevel: data.subjectId || 'economics',
            learningResourceType: 'Study Note',
            isAccessibleForFree: true,
            author: { '@type': 'Person', name: 'Prem Pokhrel' },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Notes', item: `${siteUrl}/notes` },
              { '@type': 'ListItem', position: 3, name: noteTitle, item: noteUrl },
            ],
          },
        ],
      },
    )
    shellCount++
  }
}

// 2. Process Blogs
const blogsDir = path.join(contentDir, 'blogs')
if (existsSync(blogsDir)) {
  for (const file of readdirSync(blogsDir).filter((f) => f.endsWith('.md'))) {
    const raw = readFileSync(path.join(blogsDir, file), 'utf8')
    const { data } = matter(raw)
    const id = file.replace(/\.md$/, '')
    writeShell(`/blogs/${id}`, {
      title: `${data.title || id} — Economics Blog`,
      description: data.excerpt || `Read article on ${data.title || id}.`,
      image: data.image || '',
      type: 'article',
    })
    shellCount++
  }
}

// 3. Process Subjects & Levels
const subjectsRaw = readFileSync(path.join(contentDir, 'subjects.yml'), 'utf8')
const taxonomy = yaml.load(subjectsRaw)

for (const level of taxonomy.levels || []) {
  writeShell(`/levels/${level.id}`, {
    title: `${level.title} — Prem Pokhrel ECON`,
    description: level.description || `Economics curriculum and notes for ${level.title}.`,
    type: 'website',
  })
  shellCount++
}

for (const subject of taxonomy.subjects || []) {
  const subjUrl = `${siteUrl}/subjects/${subject.id}`
  writeShell(
    `/subjects/${subject.id}`,
    {
      title: `${subject.title} — Study Materials & Units`,
      description: subject.description || `Explore guided units, notes, and quizzes for ${subject.title}.`,
      type: 'website',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: subject.title,
      description: subject.description || `Economics curriculum for ${subject.title}.`,
      url: subjUrl,
      isAccessibleForFree: true,
      provider: { '@type': 'EducationalOrganization', name: 'Prem Pokhrel ECON', url: `${siteUrl}/` },
    },
  )
  shellCount++
}

// 3b. Process Videos, Quizzes, Practice Sets, and Scheduled Tests (prevents HTTP 404 deep-link errors)
for (const collection of [
  { dir: 'videos', prefix: '/videos', fallbackType: 'Video Lesson' },
  { dir: 'quizzes', prefix: '/quizzes', fallbackType: 'Economics Quiz' },
  { dir: 'practice-sets', prefix: '/practice-sets', fallbackType: 'Practice Set' },
  { dir: 'scheduled-tests', prefix: '/scheduled-tests', fallbackType: 'Scheduled Test' },
]) {
  const dirPath = path.join(contentDir, collection.dir)
  if (!existsSync(dirPath)) continue
  for (const file of readdirSync(dirPath).filter((f) => f.endsWith('.md'))) {
    const raw = readFileSync(path.join(dirPath, file), 'utf8')
    const { data } = matter(raw)
    const id = file.replace(/\.md$/, '')
    const title = data.title || id
    const desc =
      data.instructions ||
      data.description ||
      `${collection.fallbackType}: ${title} on Prem Pokhrel ECON.`
    writeShell(`${collection.prefix}/${id}`, {
      title: `${title} — Prem Pokhrel ECON`,
      description: String(desc).slice(0, 180),
      type: 'website',
    })
    shellCount++
  }
}

// 4. Primary App Routes
const primaryRoutes = [
  { route: '/subjects', title: 'All Subjects — Prem Pokhrel ECON', description: 'Browse economics subjects from Class 11 and 12 through Bachelor’s and Master’s level.' },
  { route: '/notes', title: 'Economics Study Notes — Prem Pokhrel ECON', description: 'Comprehensive, syllabus-aligned study notes covering microeconomics, macroeconomics, and Nepalese economy.' },
  { route: '/blogs', title: 'Economics Articles & Blogs — Prem Pokhrel ECON', description: 'Insights, analysis, and contemporary discussions on economic theory and Nepal’s economy.' },
  { route: '/quizzes', title: 'Economics Quizzes & Practice — Prem Pokhrel ECON', description: 'Interactive multiple choice questions and numerical tests for economics students.' },
  { route: '/practice-sets', title: 'Practice Sets & Model Questions — Prem Pokhrel ECON', description: 'Timed practice questions and handwritten numerical exercises for exam preparation.' },
  { route: '/practice-sets/scheduled', title: 'Scheduled Tests — Practice | Prem Pokhrel ECON', description: 'Live and upcoming scheduled economics tests and Top-10 leaderboards.' },
  { route: '/practice-sets/tests', title: 'Practice Tests — Practice | Prem Pokhrel ECON', description: 'Self-paced untimed economics practice tests with photo and PDF upload.' },
  { route: '/tests', title: 'Scheduled Tests & Results — Prem Pokhrel ECON', description: 'Live and upcoming scheduled economics tests, schedules, and published Top-10 leaderboards.' },
  { route: '/videos', title: 'Economics Video Lessons — Prem Pokhrel ECON', description: 'Curated video lectures explaining key economics models and calculations.' },
  { route: '/labs', title: 'Interactive Economics Graph Labs & Numericals — Prem Pokhrel ECON', description: 'Explore elasticity, cost curves, monopoly welfare loss graphs, and unlimited worked numerical problems.' },
  { route: '/formulas', title: 'Economics Formula Cheat-Sheet Builder — Prem Pokhrel ECON', description: 'Filter and print an instant exam revision sheet of economics formulas from all notes.' },
  { route: '/about', title: 'About Prem Pokhrel — Economics, Explained', description: 'Learn more about Prem Pokhrel and the Economics Learning Platform mission.' },
  { route: '/whiteboard', title: 'Interactive Economics Whiteboard & Diagram Studio', description: 'Free digital blackboard pre-loaded with neoclassical, Keynesian, and market equilibrium curves.' },
  { route: '/teacher', title: 'Teacher Dashboard — Prem Pokhrel ECON', description: 'Filter and export classroom student practice submissions.' },
  { route: '/cms', title: 'Content Studio (CMS) — Prem Pokhrel ECON', description: 'Git-backed browser CMS for authoring notes, quizzes, practice sets, and media.' },
]

for (const r of primaryRoutes) {
  writeShell(r.route, {
    title: r.title,
    description: r.description,
    type: 'website',
  })
  shellCount++
}

console.log(`Generated ${shellCount} static directory shells with route-specific Open Graph tags.`)

