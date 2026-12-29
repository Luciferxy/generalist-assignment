import { Bounds, Grid, OrbitControls, useGLTF, useTexture } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'

export type Loaded = { url: string; kind: 'image' | 'model' }

function ImagePlane({ url, width }: { url: string; width: number }) {
  const texture = useTexture(url)
  const { width: w, height: h } = texture.image as HTMLImageElement
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[width, (width * h) / w]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function Model({ url }: { url: string }) {
  return <primitive object={useGLTF(url).scene} />
}

export function Viewer({ loaded, width }: { loaded: Loaded | null; width: number }) {
  return (
    <Canvas camera={{ position: [8, 8, 8], fov: 45 }}>
      <color attach="background" args={['#e9e9e6']} />
      <hemisphereLight args={['#ffffff', '#999999', 2]} />
      <directionalLight position={[5, 10, 3]} intensity={2} />
      <Grid infiniteGrid cellSize={1} sectionSize={5} cellColor="#c4c4c0" sectionColor="#8f8f8a" fadeDistance={60} />
      <Suspense fallback={null}>
        {loaded && (
          <Bounds key={loaded.url} fit clip observe margin={1.2}>
            {loaded.kind === 'image' ? <ImagePlane url={loaded.url} width={width} /> : <Model url={loaded.url} />}
          </Bounds>
        )}
      </Suspense>
      <OrbitControls makeDefault />
    </Canvas>
  )
}
