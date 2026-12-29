import { Component, useEffect, useState, type ReactNode } from 'react'
import { emptyProject, fileKind, parseProject } from './lib/project'
import { Viewer, type Loaded } from './Viewer'

/** Keeps the page usable when a picked file turns out to be corrupt. */
class ErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const [project, setProject] = useState(emptyProject)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [status, setStatus] = useState({ text: 'Open or drop an image, a GLB model or a saved project.', error: false })

  useEffect(() => () => { if (loaded) URL.revokeObjectURL(loaded.url) }, [loaded])

  async function open(file: File | undefined) {
    if (!file) return
    const kind = fileKind(file.name)
    if (!kind) return setStatus({ text: `${file.name} is not supported. Use PNG, JPG, WebP, GLB or JSON.`, error: true })
    if (kind !== 'project') {
      setProject((p) => ({ ...p, source: { name: file.name, kind } }))
      setLoaded({ url: URL.createObjectURL(file), kind })
      return setStatus({ text: file.name, error: false })
    }
    try {
      const saved = parseProject(await file.text())
      setProject(saved)
      setLoaded(null)
      setStatus({ text: saved.source ? `Project restored. Now open ${saved.source.name}.` : 'Project restored.', error: false })
    } catch (e) {
      setStatus({ text: (e as Error).message, error: true })
    }
  }

  function save() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: 'project.json' }).click()
    setTimeout(() => URL.revokeObjectURL(url))
  }

  return (
    <div
      className="app"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); void open(e.dataTransfer.files[0]) }}
    >
      <header>
        <h1>Starter</h1>
        <label className="file">
          Open file
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.glb,.json"
            onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }}
          />
        </label>
        <button onClick={save}>Save project</button>
      </header>
      <main>
        <ErrorBoundary key={loaded?.url ?? 'empty'} onError={() => setStatus({ text: 'That file could not be read.', error: true })}>
          <Viewer loaded={loaded} width={project.widthMetres} />
        </ErrorBoundary>
        <p role="status" className={status.error ? 'error' : ''}>{status.text}</p>
      </main>
    </div>
  )
}
