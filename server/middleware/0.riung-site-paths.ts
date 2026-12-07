// Riung Connect: send main-site paths (reserved as slugs in app.config) to the same path on the home URL,
// instead of Sink's app shell. Runs before 1.redirect.ts.
export default eventHandler((event) => {
  const { riungSitePaths } = useAppConfig()
  const homeURL = useRuntimeConfig(event).public.homeURL
  const firstSegment = event.path.split(/[/?#]/)[1]?.toLowerCase()

  if (homeURL && firstSegment && (riungSitePaths as string[]).includes(firstSegment))
    return sendRedirect(event, new URL(event.path, homeURL).href, 302)
})
