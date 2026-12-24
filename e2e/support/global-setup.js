// Runs once before the tests: refuses production and fails early, with a clear message, if the app does not answer.
const PRODUCTION_HOSTS = ['oblyk.org', 'www.oblyk.org']

export default async function globalSetup (config) {
  const baseURL = config.projects[0].use.baseURL
  if (PRODUCTION_HOSTS.includes(new URL(baseURL).hostname)) {
    throw new Error(`Tests must never run against production (${baseURL})`)
  }

  try {
    await fetch(new URL('/about', baseURL), { signal: AbortSignal.timeout(30 * 1000) })
  } catch (error) {
    throw new Error(`No answer from ${baseURL}: start the app and the API first (see e2e/README.md)`, { cause: error })
  }
}
