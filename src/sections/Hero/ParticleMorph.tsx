import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor'
import * as THREE from 'three'
import { useStore } from '../../lib/store'
import { buildShapes } from './shapes'
import { fragmentShader, vertexShader } from './shaders'

interface Props {
  progress: RefObject<number>
  dragTarget: RefObject<HTMLElement | null>
  running: boolean
  onReady: () => void
  onLost: () => void
}

// The shader writes these values straight to the screen, so they must stay in sRGB.
const brand = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace)
const SAND = brand('#CAB5A7')
const FOREST = brand('#0F4454')

/** Holds on each shape, then eases to the next. */
function holdCurve(p: number) {
  const x = Math.min(2.9999, Math.max(0, p * 3))
  const i = Math.floor(x)
  const f = Math.min(1, Math.max(0, (x - i - 0.22) / 0.56))
  return i + f
}

function Particles({ progress, dragTarget, onReady, onLost }: Omit<Props, 'running'>) {
  const dark = useStore((s) => s.theme) === 'dark'
  const hearts = useStore((s) => s.hearts)
  const { viewport, gl, size } = useThree()
  const mobile = size.width < 768
  const heartUntil = useRef(0)
  const firstHearts = useRef(hearts)
  const pointer = useRef({ x: 99, y: 99, push: 0, seen: false })
  const drag = useRef({ on: false, x: 0, y: 0, yaw: 0, pitch: 0, vyaw: 0 })

  const geometry = useMemo(() => {
    const count = window.innerWidth < 768 ? 3500 : 9000
    const s = buildShapes(count)
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < rand.length; i++) rand[i] = Math.random()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(s.monogram, 3))
    g.setAttribute('aNetwork', new THREE.BufferAttribute(s.network, 3))
    g.setAttribute('aCharger', new THREE.BufferAttribute(s.charger, 3))
    g.setAttribute('aGraph', new THREE.BufferAttribute(s.graph, 3))
    g.setAttribute('aHeart', new THREE.BufferAttribute(s.heart, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    return g
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uHeart: { value: 0 },
          uIntro: { value: 0 },
          uSize: { value: 4 },
          uScale: { value: 1 },
          uOffset: { value: new THREE.Vector2() },
          uField: { value: new THREE.Vector2(1, 1) },
          uPointer: { value: new THREE.Vector2(99, 99) },
          uPush: { value: 0 },
          uYaw: { value: 0 },
          uPitch: { value: 0 },
          uColor: { value: new THREE.Color() },
          uAlpha: { value: 1 },
        },
      }),
    [],
  )

  useEffect(() => {
    material.uniforms.uColor.value.copy(dark ? SAND : FOREST)
    material.uniforms.uAlpha.value = dark ? 0.8 : 0.72
    // Additive light only works on the dark background. On sand it would wash out.
    material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    material.needsUpdate = true
  }, [dark, material])

  useEffect(() => {
    if (hearts !== firstHearts.current) heartUntil.current = performance.now() + 3800
  }, [hearts])

  useEffect(() => {
    onReady()
    const lost = () => onLost()
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost)
      geometry.dispose()
      material.dispose()
    }
    // Runs once per canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const target = dragTarget.current
    if (!target) return
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (d.on) {
        d.vyaw = (e.clientX - d.x) * 0.006
        d.yaw += d.vyaw
        d.pitch = Math.max(-0.6, Math.min(0.6, d.pitch + (e.clientY - d.y) * 0.004))
        d.x = e.clientX
        d.y = e.clientY
      }
      if (e.pointerType === 'touch') return
      const r = gl.domElement.getBoundingClientRect()
      pointer.current.x = (e.clientX - r.left) / r.width - 0.5
      pointer.current.y = 0.5 - (e.clientY - r.top) / r.height
      pointer.current.push = 1
      pointer.current.seen = true
    }
    const down = (e: PointerEvent) => {
      drag.current.on = true
      drag.current.x = e.clientX
      drag.current.y = e.clientY
    }
    const up = () => {
      drag.current.on = false
    }
    const leave = () => {
      pointer.current.push = 0
    }
    target.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    document.addEventListener('pointerleave', leave)
    return () => {
      target.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      document.removeEventListener('pointerleave', leave)
    }
  }, [dragTarget, gl])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const u = material.uniforms
    const ease = (rate: number) => 1 - Math.exp(-rate * dt)
    u.uTime.value += dt
    u.uIntro.value = Math.min(1, u.uIntro.value + dt / 1.6)
    u.uMorph.value += (holdCurve(progress.current ?? 0) - u.uMorph.value) * ease(9)
    const heartGoal = performance.now() < heartUntil.current ? 1 : 0
    u.uHeart.value +=
      Math.sign(heartGoal - u.uHeart.value) *
      Math.min(dt / 1.1, Math.abs(heartGoal - u.uHeart.value))

    const { width, height } = viewport
    u.uField.value.set(width, height)
    if (mobile) {
      u.uScale.value = Math.min(width * 0.36, height * 0.2)
      u.uOffset.value.set(0, height * 0.24)
    } else {
      u.uScale.value = Math.min(width * 0.168, height * 0.33)
      u.uOffset.value.set(width * 0.29, height * 0.02)
    }
    u.uSize.value = (mobile ? 3.6 : 4.3) * state.gl.getPixelRatio()

    const p = pointer.current
    const goal = u.uPointer.value as THREE.Vector2
    if (p.seen) {
      if (goal.x > 90) goal.set(p.x * width, p.y * height)
      goal.x += (p.x * width - goal.x) * ease(10)
      goal.y += (p.y * height - goal.y) * ease(10)
    }
    u.uPush.value += (p.push - u.uPush.value) * ease(5)

    const d = drag.current
    if (!d.on) {
      d.yaw += d.vyaw
      d.vyaw *= Math.exp(-3 * dt)
      // Settle on the nearest front-facing turn, so letters are never left mirrored.
      const front = Math.round(d.yaw / (Math.PI * 2)) * Math.PI * 2
      if (Math.abs(d.vyaw) < 0.01) d.yaw += (front - d.yaw) * ease(1.6)
      d.pitch += (0 - d.pitch) * ease(1.6)
    }
    u.uYaw.value = d.yaw + Math.sin(u.uTime.value * 0.35) * 0.16
    u.uPitch.value = d.pitch + Math.cos(u.uTime.value * 0.28) * 0.05
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}

export default function ParticleMorph({ running, ...rest }: Props) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.75))
  return (
    <Canvas
      className="hero-canvas"
      dpr={dpr}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [0, 0, 10], fov: 40 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', pointerEvents: 'none' }}
    >
      {/* Drops the resolution once if the frame rate stays low. */}
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Particles {...rest} />
    </Canvas>
  )
}
