import { componentSlug } from '../component-exports.ts'

const cssImport = "import '@umstack/core/css'"
const webImport = "import '@umstack/web'"
const indent = (text, spaces = 2) => text.split('\n').map(line => line ? `${' '.repeat(spaces)}${line}` : '').join('\n')
const quoteAttribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

// Input examples use component tags with canonical names and JSX notation for
// expressions. Preserve authored templates, quoted JSON, and framework events.
function expressionEnd(source, start) {
  let depth = 0
  let quote
  for (let i = start; i < source.length; i++) {
    const character = source[i]
    if (quote) {
      if (character === '\\') i++
      else if (character === quote) quote = undefined
    } else if (character === '"' || character === "'" || character === '`') quote = character
    else if (character === '{') depth++
    else if (character === '}' && --depth === 0) return i + 1
  }
  throw new Error(`Unclosed expression in ${source.slice(start)}`)
}

export function renderMarkup(source, grammar, getComponent) {
  const tagStart = /<(\/?)([a-zA-Z][\w-]*)(?=[\s/>])/g
  const attribute = /(\s+)([^\s=/>]+)(?:\s*=\s*("[^"]*"|'[^']*'|\{))?/y
  const used = new Map()
  let output = ''
  let cursor = 0
  for (let match; (match = tagStart.exec(source)); ) {
    const [, closing, name] = match
    const component = /^[A-Z]/.test(name) ? getComponent(componentSlug(name)) : undefined
    if (/^[A-Z]/.test(name) && !component) throw new Error(`Component ${name} is unavailable for ${grammar}`)
    if (component) used.set(component.exportName, component)
    let tag = component?.tag ?? name
    const attrSelector = component ? /^([a-z][\w-]*)\[([a-z][\w-]*)\]$/.exec(tag) : null
    if (attrSelector) tag = closing ? attrSelector[1] : `${attrSelector[1]} ${attrSelector[2]}`
    output += `${source.slice(cursor, match.index)}<${closing}${tag}`
    cursor = tagStart.lastIndex
    while (!closing) {
      attribute.lastIndex = cursor
      const attr = attribute.exec(source)
      if (!attr) break
      const [, whitespace, key, raw] = attr
      cursor = attribute.lastIndex
      let value = raw
      if (raw === '{') {
        const start = cursor - 1
        cursor = expressionEnd(source, start)
        value = source.slice(start, cursor)
      }
      const name = grammar === 'web' && component ? componentSlug(key) : key
      let text = name + (value === undefined ? '' : `=${value}`)
      if (value?.startsWith('{')) {
        const expression = value.slice(1, -1)
        if (grammar === 'vue') text = `:${name}="${quoteAttribute(expression)}"`
        if (grammar === 'angular') text = `[${name}]="${quoteAttribute(expression)}"`
        if (grammar === 'web') {
          if (!/^-?\d+(?:\.\d+)?$/.test(expression)) {
            throw new Error(`Use a literal HTML attribute for Web ${key}: ${value}`)
          }
          text = `${name}="${expression}"`
        }
      } else if (grammar === 'angular' && component && value === undefined && /^\w+$/.test(name)) {
        text = `[${name}]="true"`
      }
      output += whitespace + text
    }
    tagStart.lastIndex = cursor
  }
  return { markup: output + source.slice(cursor), used: [...used.values()] }
}

export function renderFrameworkExample(example, id, inventory) {
  const fallback = id !== 'web' && (example.useWeb?.includes(id) || example.components.some(slug => !inventory.get(id).has(slug)))
  const grammar = fallback ? 'web' : id
  const { markup, used } = renderMarkup(example.variants?.[grammar] ?? example.markup, grammar,
    slug => inventory.get(grammar).get(slug))
  const setup = example.variantSetup?.[grammar] ?? {}
  const imports = [...(setup.imports ?? [])]
  const body = fallback ? '' : setup.body ?? ''
  const registerWeb = fallback || used.some(component => component.registerWeb)
  if (id === 'web') {
    imports.unshift(webImport)
    const script = `${imports.join('\n')}${body ? `\n\n${body}` : ''}`
    return { fallback, language: 'html', code: `<script type="module">\n${indent(script)}\n</script>\n\n${markup}` }
  }
  imports.unshift(cssImport)
  if (registerWeb) imports.push(webImport)
  const names = used.map(({ exportName }) => exportName)
  if (!fallback) imports.push(`import { ${names.join(', ')} } from '@umstack/${id}'`)

  if (id === 'vue' || id === 'svelte') {
    const script = id === 'vue' ? '<script setup lang="ts">' : '<script lang="ts">'
    const template = id === 'vue' ? `<template>\n${indent(markup)}\n</template>` : markup
    const code = `${script}\n${imports.join('\n')}${body ? `\n\n${body}` : ''}\n</script>\n\n${template}`
    return { fallback, language: id === 'vue' ? 'vue' : 'svelte', code }
  }
  if (id === 'angular') {
    imports.unshift(`import { Component${fallback ? ', CUSTOM_ELEMENTS_SCHEMA' : ''} } from '@angular/core'`)
    const scope = fallback ? 'schemas: [CUSTOM_ELEMENTS_SCHEMA]' : `imports: [${names.join(', ')}]`
    const code = `${imports.join('\n')}\n\n@Component({\n  selector: 'app-example',\n  standalone: true,\n  ${scope},\n  template: \`\n${indent(markup, 4)}\n  \`,\n})\nexport class ExampleComponent {${body ? `\n${indent(body)}\n` : ''}}`
    return { fallback, language: 'ts', code }
  }

  if (id === 'remix') imports.unshift("import type { Handle } from '@remix-run/component'")
  const parameters = id === 'remix' ? 'handle: Handle' : ''
  const render = id === 'remix' ? 'return () => (' : 'return ('
  const code = `${imports.join('\n')}\n\nexport function Example(${parameters}) {\n${body ? `${indent(body)}\n\n` : ''}  ${render}\n    <>\n${indent(markup, 6)}\n    </>\n  )\n}`
  return { fallback, language: fallback ? 'jsx' : 'tsx', code }
}
