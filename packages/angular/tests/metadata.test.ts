// @vitest-environment node

import '@angular/compiler'
import { reflectComponentType, type Type } from '@angular/core'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import { expect, test } from 'vitest'
import * as library from '../dist/index.js'

function readTypeScript(directory: string, filename: string) {
  const source = readFileSync(new URL(`../${directory}/${filename}`, import.meta.url), 'utf8')
  return ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true)
}

function isComponent(node: ts.Node): node is ts.ClassDeclaration & { name: ts.Identifier } {
  return ts.isClassDeclaration(node) && Boolean(node.name) && Boolean(ts.getDecorators(node)?.some(({ expression }) =>
    ts.isCallExpression(expression) && expression.expression.getText() === 'Component',
  ))
}

function bindingAlias(options: ts.Expression | undefined) {
  if (!options || !ts.isObjectLiteralExpression(options)) return undefined
  const alias = options.properties.find(property => property.name?.getText() === 'alias')
  return alias && ts.isPropertyAssignment(alias) && ts.isStringLiteral(alias.initializer)
    ? alias.initializer.text
    : undefined
}

function expectedBindings(component: ts.ClassDeclaration) {
  const inputs = []
  const outputs = []
  for (const member of component.members) {
    if (!ts.isPropertyDeclaration(member) || !member.initializer || !ts.isCallExpression(member.initializer)) continue
    const { expression, arguments: args } = member.initializer
    const call = expression.getText()
    const propName = member.name.getText()
    if (call === 'output') {
      outputs.push({ propName, templateName: bindingAlias(args[0]) ?? propName })
    } else if (/^(input|model)(\.required)?$/.test(call)) {
      const templateName = bindingAlias(args[call.endsWith('.required') ? 0 : 1]) ?? propName
      inputs.push({ propName, templateName, isSignal: true })
      if (call.startsWith('model')) outputs.push({ propName, templateName: `${templateName}Change` })
    }
  }
  return { inputs, outputs }
}

const components = readdirSync(new URL('../src/', import.meta.url))
  .filter(file => file.endsWith('.component.ts'))
  .flatMap(file => {
    const declarations = readTypeScript('dist', file.replace(/\.ts$/, '.d.ts')).statements
      .filter(ts.isClassDeclaration)
    return readTypeScript('src', file).statements.filter(isComponent).map(component => {
      const name = component.name.text
      return { name, component, declaration: declarations.find(node => node.name?.text === name) }
    })
  })

test.each(components)('$name publishes Angular component, factory, and binding metadata', ({ name, component, declaration }) => {
  const published = library[name as keyof typeof library] as Type<unknown>
  expect(published).toBeTypeOf('function')
  const mirror = reflectComponentType(published)
  expect(mirror?.isStandalone).toBe(true)

  const expected = expectedBindings(component)
  expect(mirror?.inputs.map(({ propName, templateName, isSignal }) => ({ propName, templateName, isSignal })))
    .toEqual(expect.arrayContaining(expected.inputs))
  expect(mirror?.inputs).toHaveLength(expected.inputs.length)
  expect(mirror?.outputs).toEqual(expect.arrayContaining(expected.outputs))
  expect(mirror?.outputs).toHaveLength(expected.outputs.length)

  expect(declaration?.members.map(member => member.name?.getText())).toEqual(expect.arrayContaining(['ɵcmp', 'ɵfac']))
})
