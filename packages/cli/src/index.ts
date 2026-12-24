#!/usr/bin/env node

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { registry } from './registry'
import type { RegistryEntry } from './registry'

let [command, ...args] = process.argv.slice(2)

let DEFAULT_OUTPUT_DIR = 'components'

switch (command) {
  case 'add':
    add(args)
    break
  case 'list':
    list()
    break
  case undefined:
  case 'help':
  case '-h':
  case '--help':
    printHelp()
    break
  default:
    console.error(`Unknown command: ${command}`)
    console.error('Run `library --help` for usage.')
    process.exit(1)
}

function add(args: string[]) {
  let outputDir = DEFAULT_OUTPUT_DIR
  let names: string[] = []

  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? ''
    if (arg === '-o' || arg === '--output') {
      let value = args[i + 1]
      if (value === undefined || value === '') {
        console.error(`Missing value for ${arg}`)
        console.error('Usage: library add <component...> [-o output-dir]')
        process.exit(1)
      }
      outputDir = value
      i++
    } else if (arg.startsWith('--output=')) {
      outputDir = arg.slice('--output='.length)
      if (!outputDir) {
        console.error('Missing value for --output')
        process.exit(1)
      }
    } else {
      names.push(arg)
    }
  }

  if (names.length === 0) {
    console.error('Usage: library add <component...> [-o output-dir]')
    process.exit(1)
  }

  // Resolve every name before writing so a typo cannot leave a partial copy behind.
  let entries: RegistryEntry[] = []
  let unknown = names.filter((name) => !registry.some((e) => e.name === name))
  if (unknown.length > 0) {
    for (let name of new Set(unknown)) console.error(`Unknown component: ${name}`)
    console.error(`Available: ${registry.map((e) => e.name).join(', ')}`)
    process.exit(1)
  }
  for (let name of new Set(names)) {
    entries.push(registry.find((e) => e.name === name)!)
  }

  let targetDir = resolve(process.cwd(), outputDir)
  let allDeps = new Set<string>()

  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true })
  }

  for (let entry of entries) {
    for (let file of entry.files) {
      let filePath = join(targetDir, file.name)
      if (existsSync(filePath)) {
        console.log(`  skip ${file.name} (already exists)`)
        continue
      }
      writeFileSync(filePath, file.content)
      console.log(`  created ${join(outputDir, file.name)}`)
    }

    for (let dep of entry.dependencies) {
      allDeps.add(dep)
    }
  }

  if (allDeps.size > 0) {
    console.log('')
    console.log('Required peer dependencies:')
    for (let dep of allDeps) {
      console.log(`  ${dep}`)
    }
  }
}

function list() {
  console.log('Available components:\n')
  for (let entry of registry) {
    console.log(`  ${entry.name} — ${entry.description}`)
  }
}

function printHelp() {
  console.log(`library — Add Remix 3 components to your app

Commands:
  add <component...> [-o dir]   Copy components into your project
  list                          Show available components

Options:
  -o, --output <dir>  Output directory (default: components)
  -h, --help          Show this help

Examples:
  npx @umstack/cli add counter
  npx @umstack/cli add counter toggle -o src/components
  npx @umstack/cli list`)
}
