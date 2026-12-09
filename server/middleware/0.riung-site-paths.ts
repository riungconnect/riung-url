// Riung Connect: send main-site paths (reserved as slugs in app.config) to the same path on the home URL,
// instead of Sink's app shell. Runs before 1.redirect.ts.
// `/` opens the dashboard login instead of the home URL; riungconnect.com is the public face.
export default eventHandler((event) => {
  if (event.path === '/')
    return sendRedirect(event, '/dashboard/login', 302)

  const { riungSitePaths } = useAppConfig()
  const homeURL = useRuntimeConfig(event).public.homeURL
  const firstSegment = event.path.split(/[/?#]/)[1]?.toLowerCase()

  if (homeURL && firstSegment && (riungSitePaths as string[]).includes(firstSegment))
    return sendRedirect(event, new URL(event.path, homeURL).href, 302)
})
