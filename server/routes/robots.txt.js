// robots.txt: everything is disallowed on staging
export default defineEventHandler((event) => {
  const { robotsDisallowAll } = useRuntimeConfig(event)
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nDisallow: ${robotsDisallowAll ? '/' : ''}\n`
})
