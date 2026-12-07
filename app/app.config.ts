// Riung Connect: top-level paths of the main site riungconnect.com (riung-website).
// They can't be short-link slugs, and server/middleware/0.riung-site-paths.ts forwards them to the main site.
const riungSitePaths = [
  'about',
  'activities',
  'cafe-partners',
  'id',
  'tentang',
  'aktivitas',
  'kafe-partner',
  'assets',
  'fonts',
]

export default defineAppConfig({
  title: 'Sink',
  documentation: 'https://docs.sink.cool',
  github: 'https://github.com/miantiao-me/sink',
  coffee: 'https://sink.cool/coffee',
  twitter: 'https://sink.cool/x',
  telegram: 'https://sink.cool/telegram',
  description: 'A Simple / Speedy / Secure Link Shortener with Analytics, 100% run on Cloudflare.',
  image: 'https://sink.cool/banner.png',
  previewTTL: 300, // 5 minutes
  slugRegex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/i,
  reserveSlug: [
    'dashboard',
    ...riungSitePaths,
  ],
  riungSitePaths,
})
