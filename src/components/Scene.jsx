import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, PerformanceMonitor, Sparkles } from '@react-three/drei'
import { scrollState } from '../lib/scroll'
import { useTheme } from '../lib/theme'
import { LOOP_SECONDS, ORB_LOOP, ORB_SHOT } from '../lib/device'

// Loop-render clock (seconds into the loop), set frame by frame by scripts/render-orb-loop.mjs
const LOOP = { t: 0 }
const TAU = Math.PI * 2

const damp = THREE.MathUtils.damp
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Data stream: thousands of particles orbiting on tilted lanes, fully animated on the GPU ---------- */
const streamVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uPacket;
  uniform float uWobble;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aRand;
  attribute vec2 aTilt;
  varying float vRand;
  varying float vAlpha;

  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
  mat3 rotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }

  void main(){
    float a = aAngle + uTime * aSpeed;
    float r = aRadius + sin(uTime * uWobble + aRand * 6.2831) * 0.06;
    vec3 p = vec3(cos(a) * r, (aRand - 0.5) * 0.14, sin(a) * r);
    p = rotZ(aTilt.y) * rotX(aTilt.x) * p;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.45 + aRand) / -mv.z;
    vRand = aRand;
    // packets of data travelling along each lane
    vAlpha = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(a * 5.0 - uTime * uPacket + aRand * 1.5), 4.0);
  }
`
const streamFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vRand;
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float s = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColorA, uColorB, step(0.62, vRand));
    gl_FragColor = vec4(col, s * vAlpha * uOpacity);
  }
`

function DataStream({ count, colors, light, lite }) {
  const mat = useRef()
  const dpr = useThree((s) => s.viewport.dpr)

  const geometry = useMemo(() => {
    const lanes = [
      [0.35, 0.2, 2.05],
      [-0.55, 0.9, 2.35],
      [1.15, -0.5, 2.7],
      [0.1, -1.2, 3.1],
      [-1.0, 0.3, 3.5],
    ]
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const radius = new Float32Array(count)
    const angle = new Float32Array(count)
    const speed = new Float32Array(count)
    const rand = new Float32Array(count)
    const tilt = new Float32Array(count * 2)
    if (ORB_LOOP) {
      // Seamless loop: every lane is 5-fold symmetric and turns exactly one fifth in LOOP_SECONDS,
      // so the last frame flows straight into the first (5 also keeps the packet pattern in step).
      const fold = 5
      const per = Math.floor(count / lanes.length / fold)
      let i = 0
      lanes.forEach((lane) => {
        const dir = lane[2] > 3 ? -1 : 1
        for (let k = 0; k < per; k++) {
          const r0 = lane[2] + (Math.random() - 0.5) * 0.22
          const a0 = Math.random() * (TAU / fold)
          const rr = Math.random()
          for (let f = 0; f < fold; f++, i++) {
            radius[i] = r0
            angle[i] = a0 + (f * TAU) / fold
            speed[i] = (dir * TAU) / fold / LOOP_SECONDS
            rand[i] = rr
            tilt[i * 2] = lane[0]
            tilt[i * 2 + 1] = lane[1]
          }
        }
      })
      for (; i < count; i++) radius[i] = 0 // spare slots: parked at the centre, hidden behind the core
    } else for (let i = 0; i < count; i++) {
      const lane = lanes[i % lanes.length]
      radius[i] = lane[2] + (Math.random() - 0.5) * 0.22
      angle[i] = Math.random() * Math.PI * 2
      speed[i] = (0.12 + Math.random() * 0.12) * (i % 2 ? 1 : 1.15) * (lane[2] > 3 ? -1 : 1)
      rand[i] = Math.random()
      tilt[i * 2] = lane[0]
      tilt[i * 2 + 1] = lane[1]
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aRadius', new THREE.BufferAttribute(radius, 1))
    g.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    g.setAttribute('aTilt', new THREE.BufferAttribute(tilt, 2))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5)
    return g
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 26 },
      uPixelRatio: { value: 1 },
      uPacket: { value: ORB_LOOP ? (2 * TAU) / LOOP_SECONDS : 1.5 },
      uWobble: { value: ORB_LOOP ? TAU / LOOP_SECONDS : 0.9 },
      uOpacity: { value: 1 },
      uColorA: { value: new THREE.Color(colors.a) },
      uColorB: { value: new THREE.Color(colors.b) },
    }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const targetA = useMemo(() => new THREE.Color(colors.a), [colors.a])
  const targetB = useMemo(() => new THREE.Color(colors.b), [colors.b])

  useFrame((_, delta) => {
    if (ORB_LOOP) uniforms.uTime.value = LOOP.t
    else uniforms.uTime.value += reduceMotion ? delta * 0.2 : delta
    uniforms.uPixelRatio.value = dpr
    uniforms.uSize.value = (light ? 34 : 26) * (lite ? 0.8 : 1)
    uniforms.uOpacity.value = light ? 0.9 : 1
    uniforms.uColorA.value.lerp(targetA, ORB_LOOP ? 1 : 0.06)
    uniforms.uColorB.value.lerp(targetB, ORB_LOOP ? 1 : 0.06)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        key={light ? 'normal' : 'additive'}
        ref={mat}
        vertexShader={streamVertex}
        fragmentShader={streamFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ---------- The central "data core" ---------- */
function Core({ colors, light, isMobile, lite }) {
  const group = useRef()
  const inner = useRef()
  const shell = useRef()
  const coreMat = useRef()
  const shellMat = useRef()
  const ringMat = useRef()
  // loop mode: a vertex of the shell on the y axis, so turning it a fifth of a turn lands on itself
  const shellGeo = useMemo(() => {
    if (!ORB_LOOP) return null
    const geo = new THREE.IcosahedronGeometry(1, 1)
    const t = (1 + Math.sqrt(5)) / 2
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, t, 0).normalize(), new THREE.Vector3(0, 1, 0))
    return geo.applyQuaternion(q)
  }, [])
  const target = useMemo(
    () => ({ core: new THREE.Color(colors.core), emissive: new THREE.Color(colors.emissive), wire: new THREE.Color(colors.wire) }),
    [colors]
  )

  useFrame((state, delta) => {
    const p = scrollState.progress
    const t = state.clock.elapsedTime
    const g = group.current
    const baseX = isMobile ? 0 : 2.35

    if (ORB_LOOP) {
      // everything below is periodic in LOOP_SECONDS
      const ph = (TAU * LOOP.t) / LOOP_SECONDS
      g.position.set(0, 0, 0)
      g.rotation.set(0.32 + Math.sin(ph) * 0.05, 0.55 + Math.sin(ph) * 0.12, 0)
      g.scale.setScalar(1.0)
      inner.current.rotation.y = Math.sin(ph) * 0.35
      coreMat.current.time = Math.sin(ph) * 2.0 // the wobble sways and returns
      shell.current.rotation.set(0, -(TAU / 5) * (LOOP.t / LOOP_SECONDS), 0) // a fifth of a turn matches the shell's 5-fold symmetry
      coreMat.current.color.copy(target.core)
      coreMat.current.emissive.copy(target.emissive)
      shellMat.current.color.copy(target.wire)
      ringMat.current.color.copy(target.wire)
      return
    }
    if (ORB_SHOT) {
      // still portrait for the pre-rendered phone image: centred, posed, framed with its particle lanes
      g.position.set(0, 0, 0)
      g.rotation.set(0.32, 0.55, 0)
      g.scale.setScalar(1.0)
      coreMat.current.color.copy(target.core)
      coreMat.current.emissive.copy(target.emissive)
      shellMat.current.color.copy(target.wire)
      ringMat.current.color.copy(target.wire)
      return
    }

    // scroll choreography: drift side-to-side through sections, rotate and breathe
    const tx = baseX * Math.cos(p * Math.PI * 3)
    const ty = isMobile ? 0.9 - p * 0.4 : -p * 0.6
    const tz = isMobile ? -1.6 : -p * 1.2
    g.position.x = damp(g.position.x, tx, 2.2, delta)
    g.position.y = damp(g.position.y, ty + Math.sin(t * 0.6) * 0.08, 2.2, delta)
    g.position.z = damp(g.position.z, tz, 2.2, delta)
    g.rotation.x = damp(g.rotation.x, p * Math.PI * 1.2 + state.pointer.y * 0.25, 3, delta)
    g.rotation.y = damp(g.rotation.y, p * Math.PI * 2 + state.pointer.x * 0.35, 3, delta)

    const spin = reduceMotion ? 0.03 : 0.18
    inner.current.rotation.y += delta * spin
    shell.current.rotation.y -= delta * spin * 0.6
    shell.current.rotation.z += delta * spin * 0.3

    coreMat.current.color.lerp(target.core, 0.06)
    coreMat.current.emissive.lerp(target.emissive, 0.06)
    shellMat.current.color.lerp(target.wire, 0.06)
    ringMat.current.color.lerp(target.wire, 0.06)
  })

  return (
    <group ref={group} position={[isMobile ? 0 : 2.35, 0, 0]}>
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.15, lite ? 8 : 18]} />
        <MeshDistortMaterial
          ref={coreMat}
          color={colors.core}
          emissive={colors.emissive}
          emissiveIntensity={0.6}
          roughness={light ? 0.35 : 0.18}
          metalness={light ? 0.25 : 0.55}
          distort={reduceMotion ? 0.15 : 0.38}
          speed={reduceMotion ? 0.4 : 1.6}
        />
      </mesh>
      <mesh ref={shell} scale={1.65}>
        {ORB_LOOP ? <primitive object={shellGeo} attach="geometry" /> : <icosahedronGeometry args={[1, 1]} />}
        <meshBasicMaterial ref={shellMat} color={colors.wire} wireframe transparent opacity={light ? 0.45 : 0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[2.05, 0.008, 6, 160]} />
        <meshBasicMaterial ref={ringMat} color={colors.wire} transparent opacity={0.5} />
      </mesh>
      <DataStream count={lite && !ORB_LOOP ? 520 : 2600} colors={colors} light={light} lite={lite} />
    </group>
  )
}

/* ---------- Floating "data blocks" scattered in space ---------- */
const BLOCKS = [
  { pos: [-6.6, 2.9, -3], geo: 'box', s: 0.34 },
  { pos: [-6.9, -2.7, -2], geo: 'oct', s: 0.38 },
  { pos: [4.8, 3.0, -3], geo: 'oct', s: 0.3 },
  { pos: [5.6, -2.7, -2], geo: 'box', s: 0.28 },
  { pos: [-9.0, 0.2, -6], geo: 'tet', s: 0.42 },
  { pos: [1.4, -3.8, -3], geo: 'box', s: 0.24 },
  { pos: [-2.6, 4.6, -6], geo: 'tet', s: 0.3 },
  { pos: [1.2, 4.2, -5], geo: 'oct', s: 0.26 },
]

function Blocks({ color, light, lite }) {
  // narrow screens only see the middle of the scene: keep the blocks that land there
  const blocks = useMemo(() => (lite ? BLOCKS.filter((b) => Math.abs(b.pos[0]) < 3) : BLOCKS), [lite])
  const group = useRef()
  const mats = useRef([])
  const target = useMemo(() => new THREE.Color(color), [color])
  useFrame((state, delta) => {
    const p = scrollState.progress
    group.current.position.y = damp(group.current.position.y, p * 4, 2, delta)
    group.current.rotation.z = damp(group.current.rotation.z, p * 0.6, 2, delta)
    for (const m of mats.current) m && m.color.lerp(target, 0.06)
  })
  return (
    <group ref={group}>
      {blocks.map((b, i) => (
        <Float key={i} speed={reduceMotion ? 0 : 1.2 + (i % 3) * 0.4} rotationIntensity={1.4} floatIntensity={1.2}>
          <mesh position={b.pos} scale={b.s} rotation={[i, i * 0.7, 0]}>
            {b.geo === 'box' && <boxGeometry args={[1, 1, 1]} />}
            {b.geo === 'oct' && <octahedronGeometry args={[1, 0]} />}
            {b.geo === 'tet' && <tetrahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial
              ref={(m) => (mats.current[i] = m)}
              color={color}
              roughness={0.3}
              metalness={light ? 0.1 : 0.6}
              flatShading
              wireframe={i % 3 === 1}
            />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

function Rig() {
  useFrame((state, delta) => {
    const cam = state.camera
    cam.position.x = damp(cam.position.x, state.pointer.x * 0.5, 2, delta)
    cam.position.y = damp(cam.position.y, state.pointer.y * 0.35, 2, delta)
    cam.lookAt(0, 0, 0)
  })
  return null
}

function Lights({ colors, light }) {
  return (
    <>
      <ambientLight intensity={light ? 0.9 : 0.35} />
      <directionalLight position={[4, 5, 5]} intensity={light ? 1.6 : 2.2} />
      <pointLight position={[-5, -2, 3]} intensity={light ? 12 : 30} color={colors.b} distance={14} />
      <pointLight position={[5, 3, -2]} intensity={light ? 8 : 25} color={colors.a} distance={14} />
    </>
  )
}

/* Renders on demand at a fixed rate: a steady 30fps beats a stuttering 45 on phones. */
// When `active` is false nothing renders: the canvas holds its last frame at zero cost.
// `kick` changing (a theme switch) renders ~1.5s anyway, so the held frame picks up the new colours.
function FrameLimiter({ fps, active, kick }) {
  const invalidate = useThree((s) => s.invalidate)
  const [burstUntil, setBurstUntil] = useState(0)
  useEffect(() => {
    setBurstUntil(performance.now() + 1500)
  }, [kick])
  useEffect(() => {
    let raf
    let last = 0
    const interval = 1000 / fps
    const loop = (t) => {
      if (!active && t > burstUntil) return // stop the loop entirely
      raf = requestAnimationFrame(loop)
      if (t - last >= interval - 2) {
        last = t
        invalidate()
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [fps, invalidate, active, burstUntil])
  return null
}

// Phones/tablets never reach this file (they get MobileOrb). Low-core computers get the light scene.
// Decided once, so the canvas never resizes mid-scroll.
const LITE =
  !ORB_SHOT &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 860 || (navigator.hardwareConcurrency || 8) <= 4)

/* Loop-render hook: window.__orbFrame(t) draws the frame t seconds into the loop. */
function LoopDriver() {
  const advance = useThree((s) => s.advance)
  useEffect(() => {
    window.__orbFrame = (t) =>
      new Promise((res) => {
        LOOP.t = t
        advance(performance.now())
        requestAnimationFrame(() => requestAnimationFrame(res))
      })
    window.__orbReady = true
  }, [advance])
  return null
}

/* Tells the page once real frames are on screen, so the phone picture can fade out under them. */
function FirstFrame({ onReady }) {
  const n = useRef(0)
  useFrame(() => {
    if (++n.current === 3) onReady?.()
  })
  return null
}

export default function Scene({ pastHero = false, onReady }) {
  const { theme, key: themeKey } = useTheme()
  const colors = theme.three
  const light = theme.light
  const [dpr, setDpr] = useState(ORB_SHOT ? window.devicePixelRatio : LITE ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 1.75))
  const [isMobile, setIsMobile] = useState(() => !ORB_SHOT && window.innerWidth < 860)
  useEffect(() => {
    const onResize = () => setIsMobile(!ORB_SHOT && window.innerWidth < 860)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <Canvas
      dpr={dpr}
      frameloop={ORB_LOOP ? 'never' : LITE ? 'demand' : 'always'}
      camera={{ position: [0, 0, 7.5], fov: 45, near: 0.1, far: 50 }}
      gl={{ antialias: !LITE, alpha: true, preserveDrawingBuffer: ORB_LOOP, powerPreference: 'high-performance', stencil: false, depth: true }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
    >
      {LITE && <FrameLimiter fps={30} active={!pastHero} kick={themeKey} />}
      {!LITE && !ORB_SHOT && <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={1} onFallback={() => setDpr(1)} />}
      <Lights colors={colors} light={light} />
      <Core colors={colors} light={light} isMobile={isMobile} lite={LITE} />
      {!ORB_SHOT && <Blocks color={colors.blocks} light={light} lite={LITE} />}
      {!LITE && !ORB_SHOT && (
        <Sparkles count={120} scale={[16, 10, 8]} size={light ? 2.4 : 2} speed={reduceMotion ? 0 : 0.25} color={colors.b} opacity={light ? 0.5 : 0.7} />
      )}
      {!ORB_SHOT && <Rig />}
      {!ORB_SHOT && <FirstFrame onReady={onReady} />}
      {ORB_LOOP && <LoopDriver />}
    </Canvas>
  )
}
