#!/usr/bin/env node

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { registry } from './registry'

let [command, ...args] = process.argv.slice(2)

let DEFAULT_OUTPUT_DIR = 'components'

switch (command) {
  case 'add':
    add(args)
    break
  case 'list':
    list()
    break
  default:
    printHelp()
}

function add(args: string[]) {
  let outputDir = DEFAULT_OUTPUT_DIR
  let names: string[] = []

  for (let i = 0; i < args.length; i++) {
    if ((args[i] === '-o' || args[i] === '--output') && args[i + 1]) {
      outputDir = args[++i]
    } else {
      names.push(args[i])
    }
  }

  if (names.length === 0) {
    console.error('Usage: library add <component...> [-o output-dir]')
    process.exit(1)
  }

  let targetDir = resolve(process.cwd(), outputDir)
  let allDeps = new Set<string>()

  for (let name of names) {
    let entry = registry.find((e) => e.name === name)
    if (!entry) {
      console.error(`Unknown component: ${name}`)
      console.error(`Available: ${registry.map((e) => e.name).join(', ')}`)
      process.exit(1)
      return
    }

    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true })
    }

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

Examples:
  npx library add counter
  npx library add counter toggle -o src/components
  npx library list`)
}
