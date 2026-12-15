import {
  Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Scene,
  ShaderMaterial, SRGBColorSpace, Texture, Vector2, WebGLRenderer,
} from 'three'

function animateMonogram(host: HTMLElement, image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return () => {}

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(host.clientWidth, host.clientHeight, false)
  const texture = new Texture(image)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  const material = new MeshBasicMaterial({ map: texture, transparent: true })
  const geometry = new PlaneGeometry(2, 2)
  const mark = new Mesh(geometry, material)
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 3
  const scene = new Scene()
  scene.add(mark)

  let frame = 0
  let stopped = false
  function stop() {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(frame)
    canvas.remove()
    host.classList.remove('is-animating')
    geometry.dispose()
    material.dispose()
    texture.dispose()
    renderer.dispose()
  }

  const started = performance.now()
  function draw(now: number) {
    const progress = Math.min(1, (now - started) / 550)
    if (progress >= 1) {
      stop()
      return
    }
    const remaining = (1 - progress) ** 3
    mark.rotation.y = -.34 * remaining
    mark.rotation.z = .045 * remaining
    mark.scale.setScalar(1 - .09 * remaining)
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }
  canvas.addEventListener('webglcontextlost', stop, { once: true })
  host.append(canvas)
  host.classList.add('is-animating')
  draw(started)
  return stop
}

export function startEffects(
  light: HTMLElement,
  monogram: HTMLElement,
  context: WebGL2RenderingContext,
  animateLogo: boolean,
) {
  const canvas = context.canvas as HTMLCanvasElement
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25))
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 2
  const cursor = new Vector2(.82, .75)
  const target = cursor.clone()
  const geometry = new PlaneGeometry(2, 2)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { cursor: { value: cursor }, aspect: { value: 1 } },
    vertexShader: `
      varying vec2 point;
      void main() {
        point = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 point;
      uniform vec2 cursor;
      uniform float aspect;
      void main() {
        vec2 offset = (point - cursor) * vec2(aspect, 1.0);
        float glow = exp(-dot(offset, offset) * 13.0);
        float outer = exp(-dot(offset, offset) * 3.5);
        vec3 color = mix(vec3(.945, .353, .188), vec3(0., .706, .608), glow);
        gl_FragColor = vec4(color, .115 * glow + .028 * outer);
      }
    `,
  })
  scene.add(new Mesh(geometry, material))
  let frame = 0

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false)
    material.uniforms.aspect.value = innerWidth / innerHeight
    renderer.render(scene, camera)
  }

  function draw() {
    frame = 0
    cursor.lerp(target, .14)
    renderer.render(scene, camera)
    if (cursor.distanceToSquared(target) > .00001) frame = requestAnimationFrame(draw)
  }

  function move(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    target.set(event.clientX / innerWidth, 1 - event.clientY / innerHeight)
    if (!frame) frame = requestAnimationFrame(draw)
  }

  let stopLogo: (() => void) | undefined
  const mark = monogram.querySelector('img')
  if (animateLogo && mark?.complete && mark.naturalWidth) {
    try { stopLogo = animateMonogram(monogram, mark) } catch { /* The static mark stays available. */ }
  }

  function stop() {
    cancelAnimationFrame(frame)
    removeEventListener('resize', resize)
    removeEventListener('pointermove', move)
    canvas.removeEventListener('webglcontextlost', stop)
    canvas.remove()
    stopLogo?.()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
  canvas.addEventListener('webglcontextlost', stop, { once: true })
  light.append(canvas)
  resize()
  addEventListener('resize', resize)
  addEventListener('pointermove', move, { passive: true })
  return stop
}
