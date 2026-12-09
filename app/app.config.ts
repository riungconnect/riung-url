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
  title: 'Riung Connect',
  siteURL: 'https://url.riungconnect.com',
  // Public host shown and copied for short links; riung-website forwards unknown paths on it to this Worker.
  shortLinkHost: 'riungconnect.com',
  homepage: 'https://riungconnect.com',
  documentation: 'https://github.com/riungconnect/riung-url#readme',
  github: 'https://github.com/riungconnect/riung-url',
  // AGPL-3.0 credit: this app is a modified version of Sink.
  upstream: 'https://github.com/miantiao-me/Sink',
  license: 'https://github.com/riungconnect/riung-url/blob/master/LICENSE',
  twitter: '',
  telegram: '',
  description: 'Short links for the Riung Connect community in Bandung: share events, partners and resources with one clean link.',
  image: 'https://url.riungconnect.com/banner.png',
  previewTTL: 300, // 5 minutes
  slugRegex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/i,
  reserveSlug: [
    'dashboard',
    ...riungSitePaths,
  ],
  riungSitePaths,
})
