export const frameworkIds = ['web', 'remix', 'react', 'vue', 'svelte', 'solid', 'angular'] as const
export type FrameworkId = typeof frameworkIds[number]

export interface SourceFile {
  path: string
  content: string
}

export interface FrameworkInfo {
  id: FrameworkId
  packageName: string
  version: string
  peerDependencies: Record<string, string>
  exports: string[]
  setup: string
}

export interface Implementation {
  exportName: string
  importPath: string
  files: SourceFile[]
}

export interface ComponentInfo {
  slug: string
  name: string
  description: string
  category: string
  documentationStatus?: string
  implementations: Partial<Record<FrameworkId, Implementation>>
}

export interface Guide {
  slug: string
  title: string
  content: string
}

export interface Catalog {
  version: string
  frameworks: FrameworkInfo[]
  components: ComponentInfo[]
  guides: Guide[]
}
