import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
for (const file of readdirSync(resolve(root, 'src'), { recursive: true })) {
  if (!file.endsWith('.ts') || file.endsWith('.d.ts')) continue
  const declaration = file.replace(/\.ts$/, '.d.ts')
  const destination = resolve(root, 'dist', declaration)
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(resolve(root, '.angular-build', declaration), destination)
}
