import { Html } from '@react-three/drei'

type Props = {
  id: number
  active: boolean
  busy: boolean
  position: [number, number, number]
  onToggle: () => void
}

export default function CounterModel({
  id, active, busy, position, onToggle
}: Props) {
  const color = !active
    ? '#475569'
    : busy ? '#f59e0b' : '#2dd4bf'

  return (
    <group position={position}>

      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[1.65, 1.1, 0.85]} />
        <meshStandardMaterial color="#24364b" />
      </mesh>

      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[1.8, 0.12, 1]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      <mesh position={[0, 0.75, 0.44]}>
        <boxGeometry args={[1.45, 0.06, 0.025]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
        />
      </mesh>

      <mesh position={[0, 1.48, -0.1]}>
        <boxGeometry args={[0.65, 0.42, 0.08]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      <mesh position={[0, 1.48, -0.055]}>
        <boxGeometry args={[0.57, 0.34, 0.01]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
        />
      </mesh>

      {active && (
        <group position={[0, 0, -0.95]}>
          <mesh position={[0, 0.8, 0]}>
            <capsuleGeometry args={[0.2, 0.45, 4, 8]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>

          <mesh position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#d9b99b" />
          </mesh>
        </group>
      )}

      <Html position={[0, 2.15, 0]} center>
        <button
          className="dt-counter-label"
          style={{ borderColor: color, color }}
          onClick={onToggle}
          title={busy ? 'Busy counter cannot be closed' : 'Toggle counter'}
        >
          C{id} | {!active ? 'Closed' : busy ? 'Busy' : 'Open'}
        </button>
      </Html>

    </group>
  )
}
