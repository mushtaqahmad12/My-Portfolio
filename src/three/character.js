// The 3D-film style character in the middle of the ring.
// public/character/body.webp holds him without moving eyes. A fine mesh bends that picture so the head
// turns, nods and smiles. The eyes are a small canvas of their own, so they can look around and blink.
import { CanvasTexture, LinearFilter, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2 } from 'three'

export const WIDTH = 1104
export const HEIGHT = 1500

// All numbers below are pixels in the original picture. The eye patch starts at 280, 396 and is 310 x 84.
const PATCH = { w: 310, h: 84 }
const SCALE = 2
const EYES = [
  {
    x: 22, cx: 68, cy: 45.2, iris: 0,
    up: [46.7, 39.8, 33.9, 29.4, 27.7, 26.4, 25, 23.9, 24.8, 26.4, 27.9, 29.6, 35.3, 43.3, 54.5],
    low: [50.2, 54.1, 59, 61.9, 64.1, 66.4, 67.6, 67.8, 68.1, 68.3, 68.3, 67, 65.5, 63.8, 61.1],
  },
  {
    x: 197, cx: 236.2, cy: 45.2, iris: 60,
    up: [57.1, 48.1, 38.4, 30.8, 28.4, 26.9, 25.3, 23.9, 24.6, 25.9, 27.2, 28.6, 32.3, 37.4, 44.6],
    low: [60.6, 62.3, 64.5, 65.9, 66.9, 68, 68.4, 68.1, 67.9, 67.7, 66.6, 64, 61.3, 57.2, 51.8],
  },
]

const along = (list, x) => {
  const i = Math.max(0, Math.min(list.length - 1.001, x / 6))
  const k = Math.floor(i)
  return list[k] + (list[k + 1] - list[k]) * (i - k)
}

const vertexShader = /* glsl */ `
  uniform vec2 turn;   // how far the head looks, -1 to 1
  uniform float smile, brow, roll, time;
  varying vec2 vUv;

  float spot(vec2 p, vec2 at, vec2 size) { vec2 d = (p - at) / size; return exp(-dot(d, d)); }

  void main() {
    vUv = uv;
    vec2 p = vec2(uv.x * ${WIDTH}.0 - 120.0, (1.0 - uv.y) * ${HEIGHT}.0);
    vec2 q = p;

    // Face: wider smile, lifted cheeks, raised brows
    float left = spot(p, vec2(340.0, 606.0), vec2(40.0, 34.0));
    float right = spot(p, vec2(530.0, 606.0), vec2(40.0, 34.0));
    q += smile * (left * vec2(-12.0, -13.0) + right * vec2(12.0, -13.0));
    q.y += smile * 5.0 * spot(p, vec2(434.0, 634.0), vec2(52.0, 20.0));
    q.y -= smile * 7.0 * (spot(p, vec2(308.0, 528.0), vec2(54.0, 44.0)) + spot(p, vec2(560.0, 528.0), vec2(54.0, 44.0)));
    q.y -= brow * 13.0 * (spot(p, vec2(334.0, 378.0), vec2(74.0, 30.0)) + spot(p, vec2(530.0, 378.0), vec2(74.0, 30.0)));

    // Loose hair at the sides and on top
    float edge = smoothstep(0.62, 1.1, length((p - vec2(434.0, 440.0)) / vec2(262.0, 350.0))) * (1.0 - smoothstep(330.0, 450.0, p.y));
    q.x += edge * (sin(time * 1.3 + p.y * 0.012) * 2.6 - turn.x * 5.0);

    // Head: a rounded volume, with the nose further forward, rotated and pressed flat again
    float head = 1.0 - smoothstep(735.0, 905.0, p.y);
    vec2 e = (p - vec2(434.0, 450.0)) / vec2(285.0, 385.0);
    float depth = 150.0 * max(0.0, 1.0 - dot(e, e)) + 46.0 * spot(p, vec2(432.0, 535.0), vec2(44.0, 62.0)) - 34.0;
    float yaw = turn.x * 0.36;
    float pitch = turn.y * 0.2;
    vec2 c = q - vec2(434.0, 470.0);
    vec2 turned = vec2(c.x * cos(yaw) + depth * sin(yaw), c.y * cos(pitch) + depth * sin(pitch));
    float near = 1.0 + (depth * cos(yaw) - c.x * sin(yaw)) * 0.00035 - depth * 0.00035;
    q = mix(q, vec2(434.0, 470.0) + turned * near, head);

    // Tilt from the neck, breathe from the chest
    vec2 n = q - vec2(434.0, 800.0);
    float a = roll * head;
    q = vec2(434.0, 800.0) + vec2(n.x * cos(a) - n.y * sin(a), n.x * sin(a) + n.y * cos(a));
    float breath = sin(time * 1.6);
    q.y -= breath * 3.2 * (0.6 + 0.4 * head);
    q.x += (q.x - 434.0) * breath * 0.004 * (1.0 - head);
    q.x += turn.x * 7.0 * (1.0 - smoothstep(800.0, 1300.0, p.y));

    vec3 local = vec3((q.x + 120.0) / ${WIDTH}.0 - 0.5, 0.5 - q.y / ${HEIGHT}.0, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(local, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D body, eyes;
  uniform vec2 turn;
  varying vec2 vUv;

  void main() {
    vec4 color = texture2D(body, vUv, -0.7);
    if (color.a < 0.01) discard;
    vec2 p = vec2(vUv.x * ${WIDTH}.0 - 120.0, (1.0 - vUv.y) * ${HEIGHT}.0);
    vec2 e = (p - vec2(280.0, 396.0)) / vec2(${PATCH.w}.0, ${PATCH.h}.0);
    vec2 rim = smoothstep(vec2(0.0), vec2(0.03, 0.08), e) * smoothstep(vec2(0.0), vec2(0.03, 0.08), 1.0 - e);
    color.rgb = mix(color.rgb, texture2D(eyes, vec2(e.x, 1.0 - e.y)).rgb, rim.x * rim.y);

    // The side turned away from the light falls into shade, which makes the turn read as 3D
    float side = clamp((p.x - 434.0) / 260.0, -1.0, 1.0) * (1.0 - smoothstep(720.0, 900.0, p.y));
    color.rgb *= 1.0 + side * turn.x * -0.22;
    // The jacket sinks into the dark of the page
    color.rgb *= 1.0 - 0.6 * smoothstep(900.0, 1500.0, p.y);
    gl_FragColor = color;
    #include <colorspace_fragment>
  }
`

export function createCharacter(base) {
  const canvas = document.createElement('canvas')
  canvas.width = PATCH.w * SCALE
  canvas.height = PATCH.h * SCALE
  const c = canvas.getContext('2d')
  c.imageSmoothingQuality = 'high'
  const eyes = new CanvasTexture(canvas)
  eyes.colorSpace = SRGBColorSpace
  eyes.generateMipmaps = false
  eyes.minFilter = LinearFilter

  const uniforms = {
    body: { value: null }, eyes: { value: eyes }, turn: { value: new Vector2() },
    smile: { value: 0 }, brow: { value: 0 }, roll: { value: 0 }, time: { value: 0 },
  }
  const mesh = new Mesh(new PlaneGeometry(1, 1, 92, 124), new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true }))
  mesh.visible = false
  mesh.frustumCulled = false

  let sheet = null
  let last = ''

  const opening = (eye) => {
    const shape = new Path2D()
    eye.up.forEach((y, i) => shape.lineTo(eye.x + i * 6, y))
    for (let i = eye.low.length - 1; i >= 0; i--) shape.lineTo(eye.x + i * 6, eye.low[i])
    shape.closePath()
    return shape
  }
  const shapes = EYES.map(opening)

  function drawEyes(lookX, lookY, shut) {
    const key = `${lookX.toFixed(2)} ${lookY.toFixed(2)} ${shut.toFixed(2)}`
    if (key === last) return
    last = key
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    c.drawImage(sheet, 0, 0, PATCH.w, PATCH.h, 0, 0, PATCH.w, PATCH.h)

    EYES.forEach((eye, n) => {
      c.save()
      c.clip(shapes[n])
      c.drawImage(sheet, eye.iris, PATCH.h * 2, 56, 56, eye.cx - 28 + lookX * 13, eye.cy - 28 + lookY * 6, 56, 56)
      // Shadow of the lid on the eyeball
      c.strokeStyle = 'rgba(40, 18, 12, 0.09)'
      const rim = new Path2D()
      eye.up.forEach((y, i) => rim.lineTo(eye.x + i * 6, y))
      for (const width of [3, 6, 9, 12]) {
        c.lineWidth = width
        c.stroke(rim)
      }
      c.restore()
      // The lashes sit on top of the iris again
      c.save()
      const lashes = new Path2D()
      eye.up.forEach((y, i) => lashes.lineTo(eye.x + i * 6, y + 0.6))
      for (let i = eye.up.length - 1; i >= 0; i--) lashes.lineTo(eye.x + i * 6, eye.up[i] - 12)
      c.clip(lashes)
      c.drawImage(sheet, 0, 0, PATCH.w, PATCH.h, 0, 0, PATCH.w, PATCH.h)
      c.restore()
      if (shut < 0.02) return

      // Lid: uncover the closed-eye skin down to the lash line, then slide the lashes along with it.
      const end = eye.x + (eye.up.length - 1) * 6
      const drop = (x) => (along(eye.low, x - eye.x) - along(eye.up, x - eye.x) - 1) * shut
      const lid = new Path2D()
      for (let x = eye.x - 22; x <= end + 22; x += 2) lid.lineTo(x, along(eye.up, x - eye.x) + Math.max(0, drop(x)) + 1)
      lid.lineTo(end + 22, 0)
      lid.lineTo(eye.x - 22, 0)
      lid.closePath()
      c.save()
      c.globalAlpha = Math.min(1, shut * 5)
      c.clip(lid)
      c.drawImage(sheet, 0, PATCH.h, PATCH.w, PATCH.h, 0, 0, PATCH.w, PATCH.h)
      c.restore()

      // Lash line on the lid edge: thin at the nose, heavier and feathered at the outer corner.
      const edge = (x) => along(eye.up, x - eye.x) + Math.max(0, drop(x)) + 0.5
      const outer = (x) => (n === 0 ? (end - x) : (x - eye.x)) / (end - eye.x)
      const line = new Path2D()
      for (let x = eye.x - 2; x <= end + 2; x += 2) line.lineTo(x, edge(x) - 1.2 - 1.7 * Math.max(0, outer(x)))
      for (let x = end + 2; x >= eye.x - 2; x -= 2) line.lineTo(x, edge(x) + 0.8)
      line.closePath()
      c.save()
      c.globalAlpha = Math.min(1, shut * 5)
      c.shadowColor = 'rgba(30, 12, 8, 0.8)'
      c.shadowBlur = 5
      c.fillStyle = '#23120d'
      c.fill(line)
      c.shadowBlur = 1.5
      c.strokeStyle = '#23120d'
      c.lineCap = 'round'
      for (let k = 0; k <= 15; k++) {
        const t = 0.25 + (k / 15) * 0.75
        const x = n === 0 ? end - t * (end - eye.x) : eye.x + t * (end - eye.x)
        const out = (n === 0 ? -1 : 1) * (1 + t * 4.5)
        const down = 1.5 + 4 * t * shut - 5 * t * (1 - shut)
        c.lineWidth = 0.9
        c.beginPath()
        c.moveTo(x, edge(x) - 0.5)
        c.quadraticCurveTo(x + out * 0.4, edge(x) + down * 0.9, x + out, edge(x) + down)
        c.stroke()
      }
      c.restore()
    })
    eyes.needsUpdate = true
  }

  const loader = new TextureLoader()
  const picture = new Image()
  const ready = Promise.all([
    loader.loadAsync(`${base}body.webp`).then((t) => {
      t.colorSpace = SRGBColorSpace
      uniforms.body.value = t
    }),
    new Promise((done, fail) => {
      picture.onload = done
      picture.onerror = fail
      picture.src = `${base}eyes.webp`
    }),
  ]).then(() => {
    sheet = picture
    drawEyes(0, 0, 0)
    mesh.visible = true
  })

  return {
    mesh,
    ready,
    // turnX, turnY: head. lookX, lookY: eyes. shut, smile, brow: 0 to 1. roll: radians.
    update(pose) {
      if (!sheet) return
      uniforms.turn.value.set(pose.turnX, pose.turnY)
      uniforms.smile.value = pose.smile
      uniforms.brow.value = pose.brow
      uniforms.roll.value = pose.roll
      uniforms.time.value = pose.time
      drawEyes(pose.lookX, pose.lookY, Math.max(pose.shut, pose.smile * 0.2))
    },
    dispose() {
      mesh.geometry.dispose()
      mesh.material.dispose()
      uniforms.body.value?.dispose()
      eyes.dispose()
    },
  }
}
