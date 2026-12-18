import yaml from 'js-yaml'

export type ParsedMarkdown = {
  frontmatter: Record<string, unknown>
  body: string
}

export function parseFrontmatter(raw: string): ParsedMarkdown {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { frontmatter: {}, body: normalized }
  }
  const endIdx = normalized.indexOf('\n---\n', 4)
  if (endIdx === -1) {
    if (normalized.endsWith('\n---')) {
      const yamlBlock = normalized.slice(4, normalized.length - 4)
      const parsed = (yaml.load(yamlBlock) as Record<string, unknown>) || {}
      return { frontmatter: parsed, body: '' }
    }
    return { frontmatter: {}, body: normalized }
  }
  const yamlBlock = normalized.slice(4, endIdx)
  const body = normalized.slice(endIdx + 5).replace(/^\n+/, '')
  const parsed = (yaml.load(yamlBlock) as Record<string, unknown>) || {}
  return { frontmatter: parsed, body }
}

export function serializeFrontmatter(frontmatter: Record<string, unknown>, body: string): string {
  const cleanFm: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(frontmatter)) {
    if (val !== undefined && val !== '') {
      cleanFm[key] = val
    }
  }
  const dumped = yaml.dump(cleanFm, {
    lineWidth: -1,
    noRefs: true,
    quotingType: '"',
  }).trimEnd()
  return `---\n${dumped}\n---\n\n${body.trimStart()}`
}

export function slugifyFilename(title: string, prefix = ''): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const combined = prefix ? `${prefix}-${base}` : base
  return combined || `untitled-${Date.now()}`
}
