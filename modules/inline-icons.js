// Inline icons: `import { mdiPencil } from '@mdi/js'` (or from assets/oblyk-icons) is replaced with
// `const mdiPencil = "M…"`, at build time and in dev. Both sources are single modules: imported normally, every
// icon used anywhere would land in one shared chunk loaded on every page; inlined, each chunk only carries its own.
// An unknown icon name fails the build. Changes to oblyk-icons/index.js need a `nuxt dev` restart.
import * as mdiIcons from '@mdi/js'
import { addVitePlugin, defineNuxtModule } from '@nuxt/kit'
import * as oblykIcons from '../app/assets/oblyk-icons/index.js'

const ICON_SOURCES = [
  { pattern: /^@mdi\/js$/, label: '@mdi/js', icons: mdiIcons },
  { pattern: /^(?:[~@]\/)?assets\/oblyk-icons(?:\/index(?:\.js)?)?$/, label: 'oblyk-icons', icons: oblykIcons }
]
const ICON_IMPORT = /import\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\2;?/g

function inlineIcons (code, file) {
  let changed = false
  const result = code.replace(ICON_IMPORT, (statement, names, _quote, source) => {
    const iconSource = ICON_SOURCES.find(s => s.pattern.test(source))
    if (!iconSource) { return statement }
    const declarations = names.split(',').map(n => n.trim()).filter(Boolean).map((specifier) => {
      const [imported, local = imported] = specifier.split(/\s+as\s+/).map(s => s.trim())
      const value = iconSource.icons[imported]
      if (typeof value !== 'string') {
        throw new TypeError(`${iconSource.label}: unknown icon "${imported}" (${file})`)
      }
      return `${local} = ${JSON.stringify(value)}`
    })
    changed = true
    // Same number of lines as the original import: line numbers stay accurate in dev
    return `const ${declarations.join(', ')}${'\n'.repeat((statement.match(/\n/g) || []).length)}`
  })
  return changed ? result : null
}

export default defineNuxtModule({
  meta: { name: 'oblyk-inline-icons' },

  setup () {
    addVitePlugin({
      name: 'oblyk:inline-icons',
      enforce: 'pre',
      transform (code, id) {
        const file = id.split('?')[0]
        if (file.includes('/node_modules/') || !/\.(vue|js|ts)$/.test(file)) { return }
        if (!code.includes('@mdi/js') && !code.includes('oblyk-icons')) { return }
        const result = inlineIcons(code, file)
        return result === null ? undefined : { code: result, map: null }
      }
    })
  }
})
