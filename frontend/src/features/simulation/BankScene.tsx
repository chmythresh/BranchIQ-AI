import { Canvas } from '@react-three/fiber'
import { OrbitControls, Html, Grid } from '@react-three/drei'

import CustomerModel from './CustomerModel'
import CounterModel from './CounterModel'

import type { SimulationState } from './simulationEngine'

type Props = {
  state: SimulationState
  running: boolean
  heatmap: boolean
  onToggle: (id: number) => void
}

export default function BankScene({
  state, running, heatmap, onToggle
}: Props) {
  const waiting = state.queue.tokens.filter(
    t => t.status === 'Waiting'
  )

  const customers = state.queue.tokens.filter(
    t => t.status !== 'Completed'
  )

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [16, 18, 22], fov: 42 }}
      fallback={<p>WebGL is unavailable on this device.</p>}
    >

      <color attach="background" args={['#080c16']} />

      <ambientLight intensity={1.4} />

      <directionalLight
        position={[8, 15, 10]}
        intensity={2.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      <OrbitControls
        makeDefault
        minDistance={12}
        maxDistance={42}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 0, 0]}
      />

      <Grid
        position={[0, -0.45, 0]}
        args={[50, 50]}
        cellSize={1}
        cellColor="#1e293b"
        sectionColor="#334155"
        fadeDistance={40}
      />

      {/* Bank floor */}

      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[18, 0.4, 14]} />
        <meshStandardMaterial color="#34465a" />
      </mesh>

      {/* Back wall */}

      <mesh position={[0, 1.5, -6.9]} castShadow>
        <boxGeometry args={[18, 3, 0.2]} />
        <meshStandardMaterial color="#172538" />
      </mesh>

      {/* Side wall */}

      <mesh position={[-8.9, 1.5, 0]} castShadow>
        <boxGeometry args={[0.2, 3, 14]} />
        <meshStandardMaterial color="#172538" />
      </mesh>

      {/* Bank branding */}

      <Html position={[0, 2.5, -6.65]} center>
        <div className="dt-bank-sign">
          BranchIQ AI
        </div>
      </Html>

      {/* Service counters */}

      {state.queue.counters.map((counter, i) => (
        <CounterModel
          key={counter.id}
          id={counter.id}
          active={counter.active}
          busy={state.queue.tokens.some(
            t => t.counter === counter.id &&
            t.status === 'Serving'
          )}
          position={[-6.25 + i * 2.5, 0, -3.8]}
          onToggle={() => onToggle(counter.id)}
        />
      ))}

      {/* Waiting area */}

      <mesh
        position={[0, 0.025, 1.5]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[12, 6]} />
        <meshBasicMaterial
          color={waiting.length >= 20
            ? '#ef4444'
            : waiting.length >= 10
            ? '#f59e0b'
            : '#2dd4bf'}
          transparent
          opacity={heatmap ? 0.25 : 0.06}
          depthWrite={false}
        />
      </mesh>

      {/* Waiting benches */}

      {[-7.2, 7.2].map(x =>
        [0, 2.4, 4.8].map(z => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[0.8, 0.18, 1.8]} />
              <meshStandardMaterial color="#0f766e" />
            </mesh>

            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.6, 0.4, 1.5]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        ))
      )}

      {/* Reception */}

      <mesh position={[-4.8, 0.55, 5.4]} castShadow>
        <boxGeometry args={[3, 1.1, 1]} />
        <meshStandardMaterial color="#0f766e" />
      </mesh>

      <Html position={[-4.8, 1.6, 5.4]} center>
        <div className="dt-zone-label">Reception</div>
      </Html>

      {/* Entrance */}

      <mesh position={[0, 0.03, 6.2]}>
        <boxGeometry args={[3, 0.04, 1.1]} />
        <meshStandardMaterial
          color="#2dd4bf"
          emissive="#2dd4bf"
          emissiveIntensity={0.4}
        />
      </mesh>

      <Html position={[0, 0.5, 7]} center>
        <div className="dt-zone-label">Entrance / Exit</div>
      </Html>

      {/* Customer movement */}

      {customers.slice(0, 80).map(token => {
        const index = waiting.findIndex(t => t.id === token.id)

        const position: [number, number, number] =
          token.status === 'Serving' && token.counter !== null
            ? [-6.25 + (token.counter - 1) * 2.5, 0, -2.5]
            : [-5.2 + (index % 10) * 1.15, 0,
                0.1 + (Math.floor(index / 10) % 8) * 0.68]

        return (
          <CustomerModel
            key={token.id}
            position={position}
            moving={running}
            color={token.status === 'Serving'
              ? '#60a5fa'
              : '#fbbf24'}
          />
        )
      })}

    </Canvas>
  )
}
