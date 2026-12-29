import { describe, expect, it } from 'vitest'
import { emptyProject, fileKind, parseProject } from './project'

describe('fileKind', () => {
  it('recognises supported files whatever the case', () => {
    expect(fileKind('plan.PNG')).toBe('image')
    expect(fileKind('house.v2.glb')).toBe('model')
    expect(fileKind('saved.json')).toBe('project')
  })
  it('rejects everything else', () => {
    expect(fileKind('plan.dwg')).toBeNull()
    expect(fileKind('noextension')).toBeNull()
  })
})

describe('parseProject', () => {
  it('round-trips a project', () => {
    const p = { ...emptyProject, source: { name: 'a.png', kind: 'image' as const } }
    expect(parseProject(JSON.stringify(p))).toEqual(p)
  })
  it.each(['nope', 'null', '{}', '{"version":1,"source":null,"widthMetres":0}'])('rejects %s', (text) => {
    expect(() => parseProject(text)).toThrow()
  })
})
