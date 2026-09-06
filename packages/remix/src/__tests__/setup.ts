// jsdom does not implement constructable stylesheet adoption yet. Component
// interaction tests do not inspect layout; browser tests cover rendered CSS.
if (!('adoptedStyleSheets' in document)) {
  Object.defineProperty(document, 'adoptedStyleSheets', { value: [], writable: true })
}
