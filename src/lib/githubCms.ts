export type GitHubConfig = {
  owner: string
  repo: string
  branch: string
  token: string
}

export type GitHubUser = {
  login: string
  avatar_url: string
  name?: string
}

export type GitHubEntry = {
  name: string
  path: string
  sha: string
  size: number
  type: 'file' | 'dir'
}

export type GitHubFile = {
  path: string
  sha: string
  content: string
}

const API_BASE = 'https://api.github.com'

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

function base64ToUtf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '')
  const binary = atob(clean)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

async function ghFetch<T>(config: GitHubConfig, endpoint: string, init?: RequestInit): Promise<T> {
  const cleanToken = config.token.trim()
  let res: Response
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${cleanToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers || {}),
      },
    })
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error'
    throw new Error(
      `Could not reach api.github.com (${detail}). Check your internet connection, disable any ad-blocker/shield blocking GitHub API, and make sure your token has no extra spaces or line breaks.`
    )
  }

  if (!res.ok) {
    let message = `GitHub API error (${res.status})`
    try {
      const errJson = (await res.json()) as { message?: string }
      if (errJson.message) message = `${message}: ${errJson.message}`
    } catch {
      // ignore non-json error body
    }
    throw new Error(message)
  }

  return (await res.json()) as T
}

export async function verifyGitHubAccess(config: GitHubConfig): Promise<{
  user: GitHubUser
  canPush: boolean
}> {
  const user = await ghFetch<GitHubUser>(config, '/user')
  const repoInfo = await ghFetch<{ permissions?: { push?: boolean } }>(
    config,
    `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`
  )
  return {
    user,
    canPush: Boolean(repoInfo.permissions?.push),
  }
}

export async function listGitHubDir(config: GitHubConfig, dirPath: string): Promise<GitHubEntry[]> {
  const data = await ghFetch<GitHubEntry[] | GitHubEntry>(
    config,
    `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${dirPath}?ref=${encodeURIComponent(config.branch)}`
  )
  return Array.isArray(data) ? data : []
}

export async function getGitHubFile(config: GitHubConfig, filePath: string): Promise<GitHubFile> {
  const data = await ghFetch<{ path: string; sha: string; content: string }>(
    config,
    `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}?ref=${encodeURIComponent(config.branch)}`
  )
  return {
    path: data.path,
    sha: data.sha,
    content: base64ToUtf8(data.content || ''),
  }
}

export async function putGitHubFile(
  config: GitHubConfig,
  filePath: string,
  textContent: string,
  message: string,
  sha?: string
): Promise<{ sha: string; commitUrl: string }> {
  return putGitHubBase64File(config, filePath, utf8ToBase64(textContent), message, sha)
}

export async function putGitHubBase64File(
  config: GitHubConfig,
  filePath: string,
  base64Content: string,
  message: string,
  sha?: string
): Promise<{ sha: string; commitUrl: string }> {
  const payload: Record<string, string> = {
    message,
    content: base64Content,
    branch: config.branch,
  }
  if (sha) payload.sha = sha

  const data = await ghFetch<{ content?: { sha?: string }; commit?: { html_url?: string } }>(
    config,
    `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  )
  return {
    sha: data.content?.sha || sha || '',
    commitUrl: data.commit?.html_url || '',
  }
}

export async function deleteGitHubFile(
  config: GitHubConfig,
  filePath: string,
  sha: string,
  message: string
): Promise<void> {
  await ghFetch<unknown>(
    config,
    `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}`,
    {
      method: 'DELETE',
      body: JSON.stringify({
        message,
        sha,
        branch: config.branch,
      }),
    }
  )
}
