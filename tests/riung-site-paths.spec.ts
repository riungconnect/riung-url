import { env } from 'cloudflare:workers'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { fetch, postJson, setLinkStoreD1Mode } from './utils'

beforeAll(async () => {
  await setLinkStoreD1Mode()
})

afterEach(() => {
  env.NUXT_PUBLIC_HOME_URL = ''
})

describe('riung main-site paths', () => {
  it('rejects them as new slugs, case-insensitively', async () => {
    for (const slug of ['about', 'ABOUT', 'cafe-partners', 'tentang']) {
      const response = await postJson('/api/link/create', { url: 'https://example.com', slug })
      expect(response.status, slug).toBe(400)
    }
  })

  it('forwards them to the same path on the home URL, keeping subpaths and query', async () => {
    env.NUXT_PUBLIC_HOME_URL = 'https://home.example.com'

    const about = await fetch('/about', { redirect: 'manual' })
    expect(about.status).toBe(302)
    expect(about.headers.get('location')).toBe('https://home.example.com/about')

    const nested = await fetch('/id/tentang?x=1', { redirect: 'manual' })
    expect(nested.headers.get('location')).toBe('https://home.example.com/id/tentang?x=1')
  })

  it('sends / to the dashboard login, even with a home URL', async () => {
    env.NUXT_PUBLIC_HOME_URL = 'https://home.example.com'

    const root = await fetch('/', { redirect: 'manual' })
    expect(root.status).toBe(302)
    expect(root.headers.get('location')).toBe('/dashboard/login')
  })

  it('leaves other paths alone', async () => {
    env.NUXT_PUBLIC_HOME_URL = 'https://home.example.com'

    const other = await fetch('/aboutus', { redirect: 'manual' })
    expect(other.headers.get('location')).not.toBe('https://home.example.com/aboutus')

    const dashboard = await fetch('/dashboard', { redirect: 'manual' })
    expect(dashboard.headers.get('location')).not.toContain('home.example.com')
  })
})
