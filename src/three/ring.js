import {
  AdditiveBlending, BackSide, BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, Fog, FrontSide, Group, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, Points, PointsMaterial, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer,
} from 'three'
import gsap from 'gsap'
import { createCharacter, HEIGHT, WIDTH } from './character.js'

const W = 2.4 // panel width
const H = 1.5 // panel height
const GAP = 0.3
const TAU = Math.PI * 2
const TAN = Math.tan((35 * Math.PI) / 360)

// Bend a flat panel so that it follows the ring.
function bentPanel(radius, mirrored) {
  const g = new PlaneGeometry(W, H, 16, 1)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / radius
    pos.setXYZ(i, Math.sin(a) * radius, pos.getY(i), Math.cos(a) * radius)
    if (mirrored) uv.setX(i, 1 - uv.getX(i))
  }
  g.computeBoundingSphere()
  return g
}

export function createRing({ canvas, images, characterPath, still, onFront, onSelect, onPlayChange }) {
  const n = images.length
  const gapAngle = TAU / n
  const radius = (n * (W + GAP)) / TAU

  // Colours come from the page, so the ring always matches the theme.
  const token = (name) => getComputedStyle(canvas).getPropertyValue(name).trim()

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  scene.fog = new Fog(new Color(token('--haze')), 1, 10)
  const camera = new PerspectiveCamera(35, 1, 0.1, 120)
  const tilted = new Group()
  const spinner = new Group()
  tilted.add(spinner)
  scene.add(tilted)

  // GSAP drives these numbers. The frame function turns them into positions.
  // On short screens the ring lies flatter, so its far side stays clear of the headline.
  const view = { tilt: canvas.clientHeight < 760 ? 0.035 : 0.12, dolly: 0, leave: 0, scrollSpin: 0, spread: still ? 1 : 0 }
  const spin = { angle: 0, speed: 0 }
  let playing = !still
  let visible = true
  let front = -1
  let baseDistance = 10
  let width = 1
  let height = 1

  const frontGeo = bentPanel(radius, false)
  const backGeo = bentPanel(radius, true)
  const loader = new TextureLoader()
  const textures = []

  const panels = images.map((src) => {
    const face = new MeshBasicMaterial({ color: token('--panel'), side: FrontSide })
    const back = new MeshBasicMaterial({ color: token('--panel'), side: BackSide })
    const panel = new Group()
    const mesh = new Mesh(frontGeo, face)
    panel.add(mesh, new Mesh(backGeo, back))
    panel.userData = { push: 0, mesh, face, back, src }
    mesh.userData.panel = panel
    spinner.add(panel)
    return panel
  })

  const loads = panels.map((panel) =>
    loader.loadAsync(panel.userData.src).then((t) => {
      t.colorSpace = SRGBColorSpace
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      textures.push(t)
      const { face, back } = panel.userData
      face.map = t
      face.color.set('#ffffff')
      face.needsUpdate = true
      back.map = t
      back.color.set('#b4b4b4')
      back.needsUpdate = true
      draw()
    }).catch(() => {}),
  )

  // The character stands in the middle, so sites pass behind and in front of him.
  const character = createCharacter(characterPath)
  const person = character.mesh
  scene.add(person)
  loads.push(character.ready.then(draw).catch((error) => console.warn('Character did not load.', error)))

  const pose = { time: 0, turnX: 0, turnY: 0, lookX: 0, lookY: 0, shut: 0, smile: 0, brow: 0, roll: 0 }
  const mood = { smile: 0, brow: 0, roll: 0, nod: 0 }
  let nextBlink = 2

  // Say hello: when the page opens, and when someone taps him.
  function greet() {
    if (still || gsap.isTweening(mood)) return
    gsap.timeline()
      .to(mood, { brow: 1, duration: 0.22, ease: 'power2.out' }, 0)
      .to(mood, { smile: 1, duration: 0.4, ease: 'power2.out' }, 0.05)
      .to(mood, { roll: 0.075, duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .to(mood, { nod: 0.9, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0.2)
      .to(mood, { brow: 0, duration: 0.6 }, 0.9)
      .to(mood, { roll: 0, duration: 0.8, ease: 'power2.inOut' }, 1.7)
      .to(mood, { smile: 0, duration: 0.9, ease: 'power2.inOut' }, 2.4)
  }

  function liveliness(time, dt) {
    // Phones have no pointer, so he looks around on his own.
    const toX = pointerSeen ? aim.x : Math.sin(time * 0.6) * 0.8
    const toY = pointerSeen ? aim.y : Math.sin(time * 0.43) * 0.35
    // Eyes arrive first, the head follows.
    const quick = Math.min(1, dt * 11)
    const slow = Math.min(1, dt * 3.6)
    pose.turnX += (toX - pose.turnX) * slow
    pose.turnY += (toY + mood.nod - pose.turnY) * Math.min(1, dt * (mood.nod ? 9 : 3.6))
    pose.lookX += (toX * 0.75 + (toX - pose.turnX) * 0.5 - pose.lookX) * quick
    pose.lookY += (toY * 0.8 - pose.lookY) * quick

    const since = time - nextBlink
    if (since > 0.24) nextBlink = time + 1.8 + Math.random() * 3.4
    pose.shut = since > 0 && since < 0.24 ? Math.min(1, Math.sin((since / 0.24) * Math.PI) * 1.25) : 0

    pose.smile = mood.smile
    pose.brow = mood.brow - pose.turnY * 0.25
    pose.roll = mood.roll + pose.turnX * 0.03 + Math.sin(time * 0.7) * 0.008
    pose.time = time
    if (view.leave < 0.98) character.update(pose)
  }

  // Dust in the light behind him
  const spot = document.createElement('canvas')
  spot.width = spot.height = 32
  const pen = spot.getContext('2d')
  const soft = pen.createRadialGradient(16, 16, 0, 16, 16, 16)
  soft.addColorStop(0, '#ffffff')
  soft.addColorStop(1, 'rgba(255,255,255,0)')
  pen.fillStyle = soft
  pen.fillRect(0, 0, 32, 32)
  const spotTexture = new CanvasTexture(spot)
  textures.push(spotTexture)
  const places = []
  while (places.length < 2100) {
    const a = Math.random() * TAU
    const far = radius * (0.35 + Math.random() * 1.15)
    places.push(Math.sin(a) * far, (Math.random() - 0.5) * 15, -Math.abs(Math.cos(a) * far) - 0.5)
  }
  const dustGeo = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(places, 3))
  const dust = new Points(dustGeo, new PointsMaterial({
    map: spotTexture, color: token('--dust'), size: 0.17, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
  }))
  scene.add(dust)

  // The camera leans towards the pointer, which separates character, ring and dust in depth.
  const aim = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  let pointerSeen = false

  function resize() {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    // The front panel takes a set share of the screen width, more on phones.
    const share = Math.min(0.5, Math.max(0.17, 0.5 - (width - 380) * 0.0005))
    baseDistance = Math.max(W / (share * 2 * TAN * camera.aspect), 6.5)
    draw()
  }

  function draw() {
    const distance = baseDistance * (1 + view.dolly * 0.3)
    const halfHeight = distance * TAN
    camera.position.set(lean.x * 1.5, -lean.y * 0.7, radius + distance)
    camera.lookAt(0, 0, 0)
    scene.fog.near = distance * 0.9
    scene.fog.far = distance + radius * (2.3 + view.dolly * 0.9)

    tilted.rotation.x = view.tilt
    // Start low under the headline, finish in the middle of the screen.
    const low = -halfHeight * (camera.aspect < 0.8 ? 0.31 : height < 760 ? 0.36 : 0.4) + radius * Math.sin(view.tilt)
    tilted.position.y = low * (1 - view.dolly) + halfHeight * 0.08 * view.dolly
    spinner.rotation.y = spin.angle + view.scrollSpin

    // Head near the top of the screen, jacket running off the bottom edge.
    const upright = camera.aspect < 0.8
    const half = (radius + distance) * TAN
    const tall = Math.min(half * (upright ? 1.3 : 1.96), half * camera.aspect * 2.8)
    person.scale.set((tall * WIDTH) / HEIGHT, tall, 1)
    // On phones the text covers the lower part, so he stands higher.
    person.position.y = -half * (upright ? 0.7 : 1.05) - tall * 0.04 + tall / 2 - view.leave * tall * 1.1

    panels.forEach((panel, i) => {
      panel.rotation.y = i * gapAngle * view.spread
      const s = 1 + panel.userData.push * 0.05 + (n - i) * 0.0025 * (1 - view.spread)
      panel.scale.set(s, 1 + panel.userData.push * 0.05, s)
    })
    renderer.render(scene, camera)

    const at = (((Math.round(-spinner.rotation.y / gapAngle) % n) + n) % n)
    if (at !== front && view.spread > 0.98) {
      front = at
      onFront(at)
    }
  }

  function frame(time, delta) {
    if (!visible) return
    const dt = Math.min(delta, 50) / 1000
    if (!drag && !gsap.isTweening(spin)) {
      const cruise = playing && view.spread > 0.98 && !hovered ? -0.07 : 0
      spin.speed += (cruise - spin.speed) * Math.min(1, dt * 2.4)
      spin.angle += spin.speed * dt
    }
    const ease = Math.min(1, dt * 3)
    lean.x += (aim.x - lean.x) * ease
    lean.y += (aim.y - lean.y) * ease
    if (!still) dust.position.y = Math.sin(time * 0.25) * 0.5
    if (!still) liveliness(time, dt)
    draw()
  }

  function setPlaying(value) {
    if (playing === value) return
    playing = value
    onPlayChange(value)
  }

  function step(direction) {
    setPlaying(false)
    gsap.killTweensOf(spin)
    spin.speed = 0
    const now = Math.round(-(spin.angle + view.scrollSpin) / gapAngle)
    const angle = -(now + direction) * gapAngle - view.scrollSpin
    if (still) spin.angle = angle
    else gsap.to(spin, { angle, duration: 0.7, ease: 'power3.out', overwrite: true })
  }

  // Dragging, tapping and hovering
  const ray = new Raycaster()
  const point = new Vector2()
  let drag = null
  let hovered = null

  function hit(e) {
    const box = canvas.getBoundingClientRect()
    point.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1)
    ray.setFromCamera(point, camera)
    const found = ray.intersectObjects(panels.map((p) => p.userData.mesh), false)[0]
    return found ? found.object.userData.panel : null
  }

  function hover(panel) {
    if (panel === hovered) return
    if (hovered) gsap.to(hovered.userData, { push: 0, duration: 0.4 })
    hovered = panel
    if (panel) gsap.to(panel.userData, { push: 1, duration: 0.3 })
    canvas.style.cursor = panel ? 'pointer' : 'grab'
  }

  function down(e) {
    if (e.button) return
    gsap.killTweensOf(spin)
    drag = { x: e.clientX, startX: e.clientX, startY: e.clientY, time: performance.now(), moved: false }
    spin.speed = 0
    canvas.setPointerCapture(e.pointerId)
  }

  function move(e) {
    if (!drag) {
      if (e.pointerType === 'mouse') hover(hit(e))
      return
    }
    const dx = e.clientX - drag.x
    const now = performance.now()
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return
    if (!drag.moved) {
      drag.moved = true
      hover(null)
      canvas.style.cursor = 'grabbing'
      setPlaying(false)
    }
    // One pixel of drag moves the front of the ring by one pixel.
    const perPixel = (2 * baseDistance * TAN * camera.aspect) / width / radius
    spin.angle += dx * perPixel
    spin.speed = still ? 0 : (dx * perPixel * 1000) / Math.max(now - drag.time, 8)
    drag.x = e.clientX
    drag.time = now
  }

  function up(e) {
    if (!drag) return
    const tapped = !drag.moved && e.type === 'pointerup'
    if (performance.now() - drag.time > 80) spin.speed = 0
    drag = null
    canvas.style.cursor = 'grab'
    if (tapped) {
      const panel = hit(e)
      if (panel) onSelect(panels.indexOf(panel))
      else if (ray.intersectObject(person, false).length) greet()
    }
  }

  const leave = () => hover(null)
  const follow = (e) => {
    if (still || e.pointerType !== 'mouse') return
    pointerSeen = true
    aim.x = (e.clientX / window.innerWidth) * 2 - 1
    aim.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', follow, { passive: true })
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('pointerleave', leave)

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
  seen.observe(canvas)
  gsap.ticker.add(frame)
  resize()

  // Opening move: the sites start as one stack and deal themselves around the ring.
  let opening
  let destroyed = false
  if (!still) {
    const patience = new Promise((done) => setTimeout(done, 2500))
    Promise.race([Promise.all(loads), patience]).then(() => {
      if (destroyed) return
      opening = gsap.timeline()
        .to(view, { spread: 1, duration: 2.4, ease: 'power3.inOut' }, 0.15)
        .fromTo(spin, { angle: 1.1 }, { angle: 0, duration: 2.4, ease: 'power3.inOut' }, 0.15)
        .call(greet, null, 2.3)
    })
  }

  return {
    view,
    step,
    setPlaying,
    destroy() {
      destroyed = true
      opening?.kill()
      gsap.killTweensOf([spin, view, mood, ...panels.map((p) => p.userData)])
      gsap.ticker.remove(frame)
      sizes.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', follow)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('pointerleave', leave)
      textures.forEach((t) => t.dispose())
      panels.forEach(({ userData }) => { userData.face.dispose(); userData.back.dispose() })
      dustGeo.dispose()
      dust.material.dispose()
      character.dispose()
      frontGeo.dispose()
      backGeo.dispose()
      renderer.dispose()
    },
  }
}
