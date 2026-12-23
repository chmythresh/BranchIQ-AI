import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { Group } from 'three'

type Props = {
  position: [number, number, number]
  color: string
  moving: boolean
}

export default function CustomerModel({
  position, color, moving
}: Props) {
  const ref = useRef<Group>(null)
  const target = new Vector3(...position)

  useFrame((state, delta) => {
    if (!ref.current) return

    if (moving) {
      ref.current.position.lerp(
        target,
        1 - Math.exp(-delta * 3)
      )

      ref.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 5) * 0.025
    }
  })

  return (
    <group ref={ref} position={position}>

      <mesh position={[0, 0.62, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.4, 4, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <mesh position={[0, 1.06, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#d9b99b" />
      </mesh>

      {[-0.1, 0.1].map(x => (
        <mesh key={x} position={[x, 0.18, 0]}>
          <boxGeometry args={[0.13, 0.36, 0.15]} />
          <meshStandardMaterial color="#263449" />
        </mesh>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0]}>
        <ringGeometry args={[0.24, 0.29, 24]} />
        <meshBasicMaterial color={color} />
      </mesh>

    </group>
  )
}
