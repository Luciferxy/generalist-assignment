export type FileKind = 'image' | 'model' | 'project'

/** Everything needed to restore the user's work. Extend this once the brief is known. */
export type Project = {
  version: 1
  source: { name: string; kind: 'image' | 'model' } | null
  widthMetres: number
}

export const emptyProject: Project = { version: 1, source: null, widthMetres: 10 }

export function fileKind(name: string): FileKind | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return 'image'
  if (ext === 'glb') return 'model'
  if (ext === 'json') return 'project'
  return null
}

export function parseProject(text: string): Project {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  const p = data as Partial<Project> | null
  const sourceOk =
    p?.source === null ||
    (typeof p?.source?.name === 'string' && ['image', 'model'].includes(p.source.kind))
  if (p?.version !== 1 || !sourceOk || typeof p.widthMetres !== 'number' || !(p.widthMetres > 0)) {
    throw new Error('That JSON is not a saved project.')
  }
  return p as Project
}
