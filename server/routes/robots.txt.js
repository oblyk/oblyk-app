// robots.txt : remplace @nuxtjs/robots (Nuxt 2), même contenu. En staging, tout est interdit.
export default defineEventHandler((event) => {
  const { robotsDisallowAll } = useRuntimeConfig(event)
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nDisallow: ${robotsDisallowAll ? '/' : ''}\n`
})
