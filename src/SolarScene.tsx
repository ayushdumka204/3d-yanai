import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useEffect, useId, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { AmbientLight, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, MathUtils, Quaternion, ShaderMaterial, Spherical, SRGBColorSpace, Vector3 } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const hotspot = new Vector3(2.67, 1.40, 1.62)
const secondaryHotspot = new Vector3(-2.11, 1.40, -1.86)
const flightPoints = [[-6.4, -5.3], [6.4, -5.3], [6.4, -1.1], [-6.4, -1.1], [-6.4, 3.6], [6.4, 3.6], [6.4, 7], [-6.4, 7]]
const vertex = `varying vec2 vUv; varying vec3 vWorld;
void main(){vUv=uv; vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
const ironbow = `
const vec3 indigo = vec3(30.,27.,75.)/255.;
const vec3 violet = vec3(76.,29.,149.)/255.;
const vec3 magenta = vec3(219.,39.,119.)/255.;
const vec3 orange = vec3(249.,115.,22.)/255.;
const vec3 crimson = vec3(220.,38.,38.)/255.;
const vec3 yellow = vec3(250.,204.,21.)/255.;
vec3 ironbow(float temperature) {
 vec3 outColor = mix(indigo,violet,smoothstep(.04,.32,temperature));
 outColor = mix(outColor,magenta,smoothstep(.30,.49,temperature));
 outColor = mix(outColor,crimson,smoothstep(.49,.64,temperature));
 outColor = mix(outColor,orange,smoothstep(.62,.76,temperature));
 outColor = mix(outColor,yellow,smoothstep(.76,.91,temperature));
 return mix(outColor,vec3(1.,.99,.89),smoothstep(.9,1.,temperature));
}`
const photovoltaic = `varying vec2 vUv; varying vec3 vWorld;
uniform float ir; uniform float fault; uniform float clock;
${ironbow}
void main(){
 vec2 grid=vUv*vec2(6.,4.); vec2 c=fract(grid);
 float edge=step(.027,min(min(c.x,1.-c.x),min(c.y,1.-c.y)));
 float bus=1.-smoothstep(.012,.028,abs(fract(c.x*2.)-.5));
 float fingers=1.-smoothstep(.018,.08,abs(fract(c.y*13.)-.5));
 float variation=fract(sin(dot(floor(grid)+floor(vWorld.xz),vec2(12.9898,78.233)))*43758.5453);
 vec3 blue=mix(vec3(.059,.143,.225),vec3(.19,.32,.42),vUv.y*.55+variation*.23);
 vec3 eye=normalize(cameraPosition-vWorld);
 blue+=vec3(.25,.31,.33)*pow(max(0.,1.-abs(vUv.x+vUv.y-1.15+eye.x*.43)),12.)*.58;
 blue=mix(vec3(.54,.63,.65),blue,edge);
 blue+=bus*.16+fingers*.042;
 float dirt=fract(sin(dot(floor(vUv*vec2(251.,171.)),vec2(127.1,311.7)))*43758.5453);
 blue=mix(blue,vec3(.47,.40,.29),smoothstep(.94,.998,dirt)*smoothstep(.65,1.,sin(vUv.x*14.+vUv.y*8.))*.43);
 float crack=1.-smoothstep(.002,.006,abs(vUv.x-(.51+vUv.y*.19+sin(vUv.y*83.)*.009)));
 blue+=crack*step(.99,fault)*smoothstep(.32,.46,vUv.y)*(1.-smoothstep(.66,.75,vUv.y))*.115;
 float d=length((vUv-vec2(.62,.57))*vec2(1.28,1.));
 float pulse=.5+.5*sin(clock*3.1+vWorld.z*.18);
 float heat=exp(-d*d*mix(160.,103.,pulse))*fault;
 float cool=.05+variation*.20+vUv.y*.035;
 float warm=exp(-pow((vWorld.x-sin(clock*.8)*6.)*1.25,2.))*.08;
 float seams=(1.-edge)*(.14+variation*.12)+bus*.075;
 vec3 thermal=ironbow(max(cool+warm+seams, heat)+heat*.045*pulse);
 gl_FragColor=vec4(mix(blue,thermal,ir),1.);
}`
const thermalFrame = `varying vec2 vUv; varying vec3 vWorld;
${ironbow}
void main(){
 float warmth = .45 + .26 * smoothstep(.22,.97, .52*vUv.y+.26*sin(vWorld.x*.48)+.23);
 gl_FragColor=vec4(ironbow(warmth),1.);
}`
const terrain = `varying vec2 vUv; varying vec3 vWorld; uniform float ir;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 p=vWorld.xz;
 float broad=noise(p*.24);
 float flecks=noise(p*vec2(3.8,6.5));
 float grazing=1.-smoothstep(.025,.17,length(fwidth(p)));
 float blades=(noise(p*vec2(32.,14.))-.5)*grazing;
 float turf=smoothstep(.22,.81,broad*.68+flecks*.32);
 float laneCenter=abs(fract((p.y+1.74+(noise(vec2(p.x*.23,4.))-.5)*.38)/3.48)-.5);
 float tracks=(1.-smoothstep(.07,.20,laneCenter))*smoothstep(.13,.75,noise(p*.77));
 vec3 grass=mix(vec3(92.,102.,59.),vec3(107.,117.,72.),turf)/255.;
 grass=mix(grass,vec3(153.,134.,91.)/255.,tracks*.43);
 grass+=(flecks-.5)*.040+blades*.052;
 vec3 thermalSoil=mix(vec3(18.,11.,36.),vec3(26.,16.,51.),broad*.55+flecks*.17+tracks*.13)/255.;
 vec3 sky=mix(vec3(224.,230.,223.),vec3(26.,16.,51.),ir)/255.;
 float haze=smoothstep(19.,98.,length(cameraPosition.xz-p));
 gl_FragColor=vec4(mix(mix(grass,thermalSoil,ir),sky,haze),1.);
}`
const beam = `varying vec2 vUv; uniform float ir; uniform float capture;
void main(){float stripes=.65+.35*sin(vUv.y*115.);gl_FragColor=vec4(1.,.65+capture*.23,.13+capture*.48, (0.05+ir*.13+capture*.19)*stripes*(.35+.65*vUv.y));}`

// The workflow retains its sharper cell and thermal rendering on the shared terrain.
const studioPanel = `varying vec2 vUv; varying vec3 vWorld;
uniform float ir; uniform float fault; uniform float clock; uniform float pixelRatio;
vec3 srgb(vec3 rgb){return rgb/255.;}
void main(){
 vec2 grid=vUv*vec2(6.,4.);
 vec2 cell=fract(grid);
 vec2 width=max(fwidth(grid)*pixelRatio,vec2(.0001));
 vec2 edge=min(cell,1.-cell)/width;
 float seam=1.-smoothstep(.25,.72,min(edge.x,edge.y));
 float bus=1.-smoothstep(.18,.60,abs(cell.x-.5)/width.x);
 float variation=fract(sin(dot(floor(grid)+floor(vWorld.xz*.5),vec2(23.17,53.91)))*1297.3);
 vec3 eye=normalize(cameraPosition-vWorld);
 vec3 blue=mix(srgb(vec3(25.,54.,87.)),srgb(vec3(54.,102.,153.)),variation*.66+vUv.y*.27);
 blue+=srgb(vec3(59.,74.,93.))*pow(max(0.,1.-abs(vUv.x+vUv.y-1.01+eye.x*.35)),9.)*.62;
 blue=mix(blue,srgb(vec3(207.,222.,236.)),max(seam*.80,bus*.48));
 vec3 violet=mix(srgb(vec3(59.,7.,100.)),srgb(vec3(109.,40.,217.)),.28+.7*variation);
 violet=mix(violet,srgb(vec3(72.,91.,231.)),.25*vUv.y);
 float distanceToCell=length((vUv-vec2(.62,.57))*vec2(1.16,1.));
 float glow=exp(-distanceToCell*distanceToCell*(66.+4.*sin(clock*2.)))*fault;
 vec3 thermal=mix(violet,srgb(vec3(190.,44.,137.)),smoothstep(.10,.36,glow));
 thermal=mix(thermal,srgb(vec3(245.,158.,11.)),smoothstep(.32,.68,glow));
 thermal=mix(thermal,srgb(vec3(254.,240.,138.)),smoothstep(.68,.92,glow));
 thermal=mix(thermal,srgb(vec3(255.,255.,242.)),smoothstep(.92,1.,glow));
 thermal=mix(thermal,srgb(vec3(220.,232.,247.)),max(seam*.76,bus*.30)*(1.-.62*glow));
 gl_FragColor=vec4(mix(blue,thermal,ir),1.);
}`

function SurfaceId({ text }: { text: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 96
    const context = canvas.getContext('2d')
    if (!context) return null
    context.fillStyle = '#0B192C'
    context.fillRect(0, 0, 256, 96)
    context.strokeStyle = '#FEF08A'
    context.lineWidth = 6
    context.strokeRect(3, 3, 250, 90)
    context.fillStyle = '#F8FAFC'
    context.font = 'bold 66px monospace'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(text, 128, 52)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    return map
  }, [text])
  useEffect(() => () => texture?.dispose(), [texture])
  if (!texture) return null
  return <mesh position={[-.50, -.53, .060]}><planeGeometry args={[.96, .36]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
}

function Drone({ thermal, progress, still, step }: SceneProps) {
  const drone = useRef<Group>(null)
  const scanner = useRef<Group>(null)
  const rotors = useRef<(Group | null)[]>([])
  const point = useMemo(() => new Vector3(), [])
  const origin = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const up = useMemo(() => new Vector3(0, 1, 0), [])
  const rotation = useMemo(() => new Quaternion(), [])
  const scannerMaterial = useRef<ShaderMaterial>(null)
  const scanUniform = useMemo(() => ({ ir: { value: 0 }, capture: { value: 0 } }), [])
  const motorPositions = [[-1.15, -.78], [1.15, -.78], [-1.15, .78], [1.15, .78]]
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    if (!drone.current || !scanner.current) return
    const flight = step === 0
    const pathTime = still ? 2.45 : (t * .48) % (flightPoints.length * 2 - 2)
    const route = pathTime < flightPoints.length - 1 ? pathTime : (flightPoints.length * 2 - 2) - pathTime
    const leg = Math.min(Math.floor(route), flightPoints.length - 2)
    const [ax, az] = flightPoints[leg], [bx, bz] = flightPoints[leg + 1]
    const x = flight ? MathUtils.lerp(ax, bx, route - leg) : -.65 + Math.sin(t * .65) * .32
    const z = flight ? MathUtils.lerp(az, bz, route - leg) : -.55
    const y = 4.7 + Math.sin(t * 1.8) * .09
    drone.current.position.set(x, y, z)
    drone.current.rotation.y = flight ? -Math.atan2(bz - az, bx - ax) + (pathTime > flightPoints.length - 1 ? Math.PI : 0) : -.24 + Math.sin(t * .65) * .1
    rotors.current.forEach((motor, i) => { if (motor) motor.rotation.y = t * (i % 2 ? 37 : -37) })
    origin.set(x, y - .23, z)
    if (flight) point.set(x, 1.4, z)
    else {
      point.copy(hotspot)
      point.x += Math.sin(t * 1.04) * (thermal ? .75 : 2.25) * (1 - progress.current)
    }
    direction.subVectors(origin, point)
    scanner.current.position.copy(origin).lerp(point, .5)
    scanner.current.quaternion.copy(rotation.setFromUnitVectors(up, direction.clone().normalize()))
    scanner.current.scale.set(1, direction.length(), 1)
    scanner.current.visible = step === undefined || step === 0 || step === 2
    if (scannerMaterial.current) {
      scannerMaterial.current.uniforms.ir.value = thermal ? 1 : 0
      scannerMaterial.current.uniforms.capture.value = flight ? (still ? .25 : Math.pow(Math.max(0, Math.sin(t * 3.8)), 12)) : 0
    }
  })
  return <>
    <group ref={drone}>
      <mesh><boxGeometry args={[.82, .28, .72]} /><meshStandardMaterial color="#28323a" metalness={.5} roughness={.43} /></mesh>
      <mesh position={[0, .16, -.02]}><boxGeometry args={[.67, .10, .53]} /><meshStandardMaterial color="#d8dedf" metalness={.5} roughness={.34} /></mesh>
      <mesh position={[0, -.21, .33]}><sphereGeometry args={[.16, 16, 12]} /><meshStandardMaterial color="#283b45" metalness={.75} roughness={.3} /></mesh>
      <mesh position={[0, -.21, .465]}><cylinderGeometry args={[.076, .09, .064, 16]} /><meshStandardMaterial color="#d79c35" metalness={.65} roughness={.27} /></mesh>
      {motorPositions.map(([x, z], i) => <group key={i}>
        <mesh position={[x / 2, .015, z / 2]} rotation={[0, -Math.atan2(z, x), 0]}><boxGeometry args={[Math.hypot(x, z), .09, .13]} /><meshStandardMaterial color="#343e45" metalness={.5} /></mesh>
        <mesh position={[x, .055, z]}><cylinderGeometry args={[.15, .135, .19, 20]} /><meshStandardMaterial color="#9da9af" metalness={.64} roughness={.34} /></mesh>
        <group position={[x, .19, z]} ref={(el) => { rotors.current[i] = el }}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[.53, 24]} /><meshBasicMaterial color="#354854" transparent opacity={.12} side={DoubleSide} depthWrite={false} /></mesh>
          <mesh><boxGeometry args={[1.02, .024, .086]} /><meshStandardMaterial color="#202d36" roughness={.56} /></mesh>
          <mesh position={[.46, .017, 0]}><boxGeometry args={[.10, .025, .079]} /><meshStandardMaterial color="#f6a514" /></mesh>
        </group>
        <mesh position={[x, -.054, z]}><sphereGeometry args={[.05, 10, 8]} /><meshBasicMaterial color={i < 2 ? '#ffd56e' : '#eff5fa'} /></mesh>
      </group>)}
    </group>
    <group ref={scanner}><mesh><coneGeometry args={[.98, 1, 38, 1, true]} /><shaderMaterial ref={scannerMaterial} vertexShader={vertex} fragmentShader={beam} uniforms={scanUniform} transparent side={DoubleSide} depthWrite={false} /></mesh></group>
  </>
}

const modules = Array.from({ length: 42 }, (_, i) => ({
  x: (i % 7 - 3) * 2.39, z: (Math.floor(i / 7) - 2.5) * 3.48,
  fault: i === 25 ? 1 : i === 16 ? 2 : 0,
}))
const tilt = -1.23
const sceneFov = 37
const workflowLook = new Vector3(0, 2.35, 0)
const workflowAzimuth = MathUtils.degToRad(36)
const workflowDirection = new Vector3(Math.sin(workflowAzimuth), Math.tan(MathUtils.degToRad(22)), Math.cos(workflowAzimuth)).normalize()

function workflowDistance(aspect: number) {
  // Keep the reference's foreground crop instead of zooming out to fit the whole field.
  return MathUtils.lerp(15.5, 13.5, MathUtils.clamp((aspect - 1.26) / 2, 0, 1))
}

const studioHotspots = [25, 16].map(index => {
  const { x, z } = modules[index]
  return new Vector3(.12 * 2.27, .07 * 2.10, .054).applyAxisAngle(new Vector3(1, 0, 0), tilt).add(new Vector3(x, 1.3, z))
})
export type SceneProps = { thermal: boolean; progress: { current: number }; still: boolean; step?: number; surface?: RefObject<HTMLDivElement | null>; pin?: RefObject<HTMLButtonElement | null>; analysisPins?: RefObject<(HTMLButtonElement | null)[]>; onHotspot?: () => void }

function Farm(props: SceneProps) {
  const { thermal, progress, still, step, surface, pin, analysisPins, onHotspot } = props
  const studio = step === 0 || step === 2
  const { camera, gl, setDpr, setFrameloop } = useThree()
  const orbit = useRef<OrbitControls | null>(null)
  const workflowFramed = useRef(false)
  const offset = useMemo(() => new Vector3(), [])
  const projected = useMemo(() => new Vector3(), [])
  const spherical = useMemo(() => new Spherical(), [])
  const ambient = useRef<AmbientLight>(null)
  const sunlight = useRef<DirectionalLight>(null)
  const [panels, earth, frame] = useMemo(() => [
    (studio ? [0, 1, .86] : [0, 1, .93]).map(fault => new ShaderMaterial({ vertexShader: vertex, fragmentShader: studio ? studioPanel : photovoltaic, uniforms: { ir: { value: 0 }, fault: { value: fault }, clock: { value: 0 }, pixelRatio: { value: 1 } } })),
    new ShaderMaterial({ vertexShader: vertex, fragmentShader: terrain, uniforms: { ir: { value: 0 } } }),
    new ShaderMaterial({ vertexShader: vertex, fragmentShader: thermalFrame }),
  ] as const, [studio])
  useEffect(() => () => { panels.forEach(material => material.dispose()); earth.dispose(); frame.dispose() }, [panels, earth, frame])
  const target = useMemo(() => new Vector3(0, 1.4, .1), [])
  const desired = useMemo(() => new Vector3(), [])
  const aim = useMemo(() => new Vector3(), [])
  const closeup = useMemo(() => hotspot.clone().add(new Vector3(.45, 1.5, 2.15)), [])
  const sky = useMemo(() => new Color(), [])
  const daylight = useMemo(() => new Color('#e0e6df'), [])
  const infrared = useMemo(() => new Color('#1A1033'), [])
  useEffect(() => {
    const phone = window.matchMedia('(width < 768px)')
    let observer: IntersectionObserver | undefined
    let wasPhone = false
    function sync() {
      observer?.disconnect()
      if (!phone.matches && !wasPhone) return
      wasPhone = phone.matches
      setDpr([1, wasPhone ? 1.35 : studio ? 2 : 1.6])
      setFrameloop('always')
      if (wasPhone && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(([entry]) => {
          if (phone.matches && entry) setFrameloop(entry.isIntersecting ? 'always' : 'never')
        }, { rootMargin: '120px 0px' })
        observer.observe(gl.domElement)
      }
    }
    sync()
    phone.addEventListener('change', sync)
    return () => {
      phone.removeEventListener('change', sync)
      observer?.disconnect()
    }
  }, [gl, setDpr, setFrameloop, studio])
  useEffect(() => {
    if (step !== undefined || !surface?.current) return
    const host = surface.current
    const controls = new OrbitControls(camera, gl.domElement)
    controls.enableDamping = !still
    controls.dampingFactor = .095
    controls.enableZoom = false
    controls.enablePan = false
    controls.minAzimuthAngle = -Infinity
    controls.maxAzimuthAngle = Infinity
    controls.minPolarAngle = .08
    controls.maxPolarAngle = 1.51
    controls.rotateSpeed = .66
    controls.target.set(0, 1.48, .2)
    controls.update()
    const mobileTablet = window.matchMedia('(max-width: 1023px)')
    const syncTouchAction = () => { gl.domElement.style.touchAction = mobileTablet.matches ? 'pan-y' : 'none' }
    syncTouchAction()
    mobileTablet.addEventListener('change', syncTouchAction)
    orbit.current = controls
    function keyboard(event: KeyboardEvent) {
      if (event.target !== host || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return
      event.preventDefault()
      if (event.key === 'Home') {
        camera.position.copy(controls.target).add(offset.set(11.5, 7.42, 14.9).setLength(camera.position.distanceTo(controls.target)))
      } else {
        spherical.setFromVector3(offset.subVectors(camera.position, controls.target))
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') spherical.theta += event.key === 'ArrowLeft' ? -.14 : .14
        else spherical.phi = MathUtils.clamp(spherical.phi + (event.key === 'ArrowUp' ? -.12 : .12), .08, 1.51)
        camera.position.copy(controls.target).add(offset.setFromSpherical(spherical))
      }
      controls.update()
    }
    host.addEventListener('keydown', keyboard)
    return () => {
      host.removeEventListener('keydown', keyboard)
      controls.dispose()
      orbit.current = null
    }
  }, [camera, gl, offset, spherical, step, still, surface])
  useFrame(({ camera, clock, scene, size }, delta) => {
    const dt = still ? 1 : 1 - Math.exp(-delta * 5)
    const z = progress.current
    const phase = step === undefined ? 0 : step * .25
    const mobile = size.width < 450 ? 1.16 : 1
    desired.set((11.5 - phase * 10) * mobile, (8.9 + phase * 2) * mobile, (15.1 + phase * 3) * mobile)
    desired.lerp(closeup, z * .97)
    aim.set(0, 1.48, .2).lerp(hotspot, z)
    if (studio) {
      const aspect = size.width && size.height ? size.width / size.height : 2.6
      aim.copy(workflowLook)
      desired.copy(aim).addScaledVector(workflowDirection, workflowDistance(aspect))
    }
    if (orbit.current) {
      const controls = orbit.current
      offset.subVectors(camera.position, controls.target)
      const radius = MathUtils.lerp(offset.length(), desired.distanceTo(aim), dt)
      controls.target.lerp(aim, dt)
      camera.position.copy(controls.target).add(offset.setLength(radius))
      controls.update()
    } else {
      const cameraBlend = studio && !workflowFramed.current ? 1 : dt
      if (studio) workflowFramed.current = true
      camera.position.lerp(desired, cameraBlend)
      target.lerp(aim, cameraBlend)
      camera.lookAt(target)
    }
    const marker = pin?.current
    if (marker) {
      projected.copy(hotspot).add(offset.set(0, .16, 0)).project(camera)
      const visible = projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < .84 && Math.abs(projected.y) < .77
      marker.style.visibility = visible ? 'visible' : 'hidden'
      if (visible) {
        marker.style.left = `${50 + projected.x * 50}%`
        marker.style.top = `${50 - projected.y * 50}%`
      }
    }
    if (step === 2 && analysisPins) {
      camera.updateMatrixWorld()
      analysisPins.current.forEach((element, index) => {
        if (!element) return
        projected.copy(studioHotspots[index] ?? secondaryHotspot).project(camera)
        element.style.left = `${50 + projected.x * 50}%`
        element.style.top = `${50 - projected.y * 50}%`
      })
    }
    const ir = studio ? Number(thermal) : MathUtils.lerp(earth.uniforms.ir.value, thermal ? 1 : 0, dt)
    panels.forEach(material => { material.uniforms.ir.value = ir; material.uniforms.clock.value = still ? 0 : clock.elapsedTime; material.uniforms.pixelRatio.value = gl.getPixelRatio() })
    earth.uniforms.ir.value = ir
    if (ambient.current) ambient.current.intensity = studio ? 1.8 : MathUtils.lerp(1.5, 1.05, ir)
    if (sunlight.current) sunlight.current.intensity = studio ? 3.2 : MathUtils.lerp(2.5, 1.7, ir)
    sky.copy(daylight).lerp(infrared, ir)
    scene.background = sky
  })
  return <>
    <ambientLight ref={ambient} intensity={1.5} />
    <directionalLight ref={sunlight} position={[-7, 13, 4]} intensity={2.5} color="#fff1d7" />
    {studio && <directionalLight position={[7, 5, -8]} intensity={.8} color={thermal ? '#c7e5ff' : '#e7ebdc'} />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={earth}><planeGeometry args={[200, 200]} /></mesh>
    {modules.map(({ x, z, fault }, i) => <group key={i} position={[x, 0, z]}>
      {[-.81, .81].map(leg => <mesh key={leg} position={[leg, .55, -.23]}><boxGeometry args={[.075, 1.1, .08]} /><meshStandardMaterial color={studio ? '#a4b6c7' : '#77868c'} roughness={studio ? .46 : .73} metalness={.47} /></mesh>)}
      <mesh position={[.12, .007, -.36]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.28, 1.57]} /><meshBasicMaterial color="#17231d" transparent opacity={.26} depthWrite={false} /></mesh>
      <group position={[0, 1.3, 0]} rotation={[tilt, 0, 0]}>
        <mesh><boxGeometry args={[2.34, 2.17, .095]} />{thermal && !studio ? <primitive object={frame} attach="material" /> : <meshStandardMaterial color={studio ? '#d8e3ef' : '#c2ccd0'} metalness={studio ? .48 : .75} roughness={.31} />}</mesh>
        <mesh position={[0, 0, .052]} material={panels[fault]}><planeGeometry args={[2.27, 2.10]} /></mesh>
        {step === 2 && fault > 0 && <SurfaceId text={fault === 1 ? 'C16' : 'A04'} />}
        {!studio && fault === 1 && <mesh position={[.28, .147, .059]} onClick={(event) => { if (event.delta < 5) { event.stopPropagation(); onHotspot?.() } }}><ringGeometry args={[0, .27, 40]} /><meshBasicMaterial color="#ffbf45" transparent opacity={thermal ? .10 : .035} depthWrite={false} /></mesh>}
      </group>
    </group>)}
    {step === 0 && <group>
      {flightPoints.map(([x, z], i) => {
        const next = flightPoints[i + 1]
        return <group key={i}>
          <mesh position={[x, 1.78, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.19, .29, 24]} /><meshBasicMaterial color="#ffe49d" side={DoubleSide} /></mesh>
          {next && <mesh position={[(x + next[0]) / 2, 1.78, (z + next[1]) / 2]} rotation={[0, -Math.atan2(next[1] - z, next[0] - x), 0]}><boxGeometry args={[Math.hypot(next[0] - x, next[1] - z), .026, .07]} /><meshBasicMaterial color="#ffc66b" transparent opacity={.86} /></mesh>}
        </group>
      })}
    </group>}
    {step !== 2 && <Drone {...props} />}
  </>
}

function FieldBackdrop({ thermal, id }: { thermal: boolean; id: string }) {
  return <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-field`} x2="0%" y2="100%"><stop stopColor={thermal ? '#1A1033' : '#e0e6df'} /><stop offset=".26" stopColor={thermal ? '#160d2b' : '#6B7548'} /><stop offset="1" stopColor={thermal ? '#120B24' : '#5C663B'} /></linearGradient>
      <radialGradient id={`${id}-patch`}><stop stopColor={thermal ? '#23153e' : '#9b8c60'} stopOpacity=".45" /><stop offset="1" stopColor={thermal ? '#23153e' : '#9b8c60'} stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="100" height="100" fill={`url(#${id}-field)`} />
    {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={(i * 43) % 106} cy={26 + (i * 17) % 74} rx={10 + (i * 7) % 24} ry={2 + (i * 3) % 9} fill={`url(#${id}-patch)`} />)}
  </svg>
}

function WorkflowFallback({ thermal }: { thermal: boolean }) {
  const id = useId()
  return <svg className="h-full w-full" viewBox="0 0 600 240" preserveAspectRatio="none" role="img" aria-label={thermal ? 'Illustrated thermal array with two hot spots' : 'Illustrated drone over an outdoor solar field'}>
    <defs>
      <radialGradient id={`${id}-heat`}><stop stopColor="#fffdeb" /><stop offset=".27" stopColor="#FEF08A" /><stop offset=".54" stopColor="#F59E0B" /><stop offset=".8" stopColor="#c42c85" /><stop offset="1" stopColor="#c42c85" stopOpacity="0" /></radialGradient>
    </defs>
    <FieldBackdrop thermal={thermal} id={id} />
    {modules.map((_, i) => {
      const col = i % 7 - 3, row = Math.floor(i / 7) - 2.5
      return <g key={i} transform={`translate(${300 + col * 64 - row * 32} ${119 + row * 32 + col * 9}) matrix(1 .14 -.47 .83 0 0)`}>
        <path d="M-26 6v12m49-12v12" stroke={thermal ? '#738da7' : '#718599'} strokeWidth="2" />
        <rect x="-29" y="-11" width="58" height="22" fill={thermal ? ['#3B0764', '#5825aa', '#6D28D9'][i % 3] : '#294e76'} stroke="#bfcfe0" strokeWidth="1.5" />
        {[1, 2, 3, 4, 5].map(n => <path key={n} d={`M${-29 + n * 58 / 6} -11v22`} stroke="#dae6f3" strokeOpacity=".78" strokeWidth=".8" />)}
        <path d="M-29-5.5h58M-29 0h58M-29 5.5h58" stroke="#dae6f3" strokeOpacity=".78" strokeWidth=".8" />
        {thermal && (i === 25 || i === 16) && <ellipse cx="7" cy="1" rx="15" ry="9" fill={`url(#${id}-heat)`} />}
      </g>
    })}
    {!thermal && <g transform="translate(288 49)"><path d="M0 10 -42 100H40Z" fill="#F59E0B" opacity=".17" /><path d="M-29-14L29 13M29-14L-29 13M-42-14h26m32 0h26M-42 13h26m32 0h26" fill="none" stroke="#334155" strokeWidth="4" /><rect x="-11" y="-6" width="22" height="12" rx="3" fill="#CFDAE4" stroke="#475569" /><circle cx="0" cy="8" r="4" fill="#F59E0B" /></g>}
  </svg>
}

function Fallback({ thermal, step }: { thermal: boolean; step?: number }) {
  const id = useId()
  if (step === 0 || step === 2) return <WorkflowFallback thermal={thermal} />
  return <svg className="h-full w-full" viewBox="0 0 700 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated solar array and inspection drone">
    <FieldBackdrop thermal={thermal} id={id} />
    {Array.from({ length: 7 }, (_, row) => Array.from({ length: 7 }, (_, col) => <g key={`${row}-${col}`} transform={`translate(${col * (57 + row * 8) - row * 24 + 30} ${125 + row * row * 7 + col * 9}) skewX(-28)`}>
      <rect width={49 + row * 8} height={15 + row * 4} fill={thermal ? (row + col) % 3 === 0 ? '#4c1d95' : '#1e1b4b' : '#203e57'} stroke={thermal ? '#db2777' : '#b5bec3'} strokeWidth="1.3" />
      {[1, 2, 3, 4, 5].map(n => <path key={n} d={`M${n * (49 + row * 8) / 6},0v${15 + row * 4}`} stroke={thermal ? '#a84598' : '#8497a1'} strokeWidth=".65" />)}
      <path d={`M0,${(15 + row * 4) / 2}h${49 + row * 8}`} stroke={thermal ? '#a84598' : '#8497a1'} strokeWidth=".65" />
      {thermal && ((row === 4 && col === 3) || (row === 3 && col === 2)) && <g><circle cx={(49 + row * 8) * .62} cy={(15 + row * 4) * .55} r="8" fill="#dc2626" /><circle cx={(49 + row * 8) * .62} cy={(15 + row * 4) * .55} r="4" fill="#facc15" /></g>}
    </g>))}
    {step === 0 && <path d="M181 179 586 224 546 263 138 213 100 255 511 304" stroke="#ffca66" strokeWidth="3" strokeDasharray="8 5" fill="none" />}
    {step !== 2 && <><path d="M339 101 292 253 395 252Z" fill="#ffbd42" opacity=".25" /><ellipse cx="343" cy="251" rx="51" ry="12" fill="none" stroke="#ffbd42" opacity=".8" />
    <path d="m298 68 29 18m50-18-29 18m-50 19 29-15m50 15-29-15" stroke="#293d4a" strokeWidth="7" /><path d="M272 65h50m30 0h50m-130 43h50m30 0h50" stroke="#293d4a" strokeWidth="4" /><rect x="321" y="77" width="35" height="22" rx="6" fill="#dbe0e1" /><circle cx="339" cy="98" r="6" fill="#344957" /></>}
  </svg>
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function SolarScene(props: SceneProps) {
  const fallback = <Fallback thermal={props.thermal} step={props.step} />
  const studio = props.step === 0 || props.step === 2
  const position: [number, number, number] = studio
    ? workflowLook.clone().addScaledVector(workflowDirection, workflowDistance(2.6)).toArray()
    : [11.5, 8.9, 15.1]
  return <SceneBoundary fallback={fallback}>
    <Canvas fallback={fallback} dpr={[1, studio ? 2 : 1.6]} camera={{ position, fov: sceneFov, near: .1, far: 180 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <Farm {...props} />
    </Canvas>
  </SceneBoundary>
}
