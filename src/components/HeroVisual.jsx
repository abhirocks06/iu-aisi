import { useEffect, useRef } from 'react'

const UP = -Math.PI / 2

/** Formations — trajectory graph, AISI wordmark. */
const SEQUENCE = [
  { id: 'trajectory', hold: 3000 },
  { id: 'aisi', hold: 3300 },
]
const FADE_MS = 2100
const INTRO_MS = 2200
const LOOP_MS = SEQUENCE.reduce((s, step) => s + step.hold, 0)
const FIRST_SHAPE = SEQUENCE[0].id

function makeRand(seed0) {
  let seed = seed0
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function wrap(a) {
  return Math.atan2(Math.sin(a), Math.cos(a))
}

function smootherstep(t) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax
  const aby = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby + 1e-6)))
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t))
}

function softBand(d, half) {
  return Math.max(0, 1 - d / half) ** 1.15
}

function buildAisiMask(width, height) {
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.round(width))
  off.height = Math.max(1, Math.round(height))
  const g = off.getContext('2d', { willReadFrequently: true })
  g.clearRect(0, 0, off.width, off.height)
  g.fillStyle = '#000'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const size = Math.min(off.width * 0.28, off.height * 0.72)
  g.font = `500 ${size}px "Newsreader", "Iowan Old Style", Georgia, serif`
  const letters = ['A', 'I', 'S', 'I']
  const gap = size * 0.52
  const total = gap * (letters.length - 1)
  letters.forEach((ch, i) => {
    g.fillText(ch, off.width / 2 - total / 2 + i * gap, off.height / 2)
  })
  return {
    width: off.width,
    height: off.height,
    data: g.getImageData(0, 0, off.width, off.height).data,
  }
}

function maskAt(mask, x, y) {
  if (!mask) return 0
  const ix = Math.round(x)
  const iy = Math.round(y)
  if (ix < 0 || iy < 0 || ix >= mask.width || iy >= mask.height) return 0
  return mask.data[(iy * mask.width + ix) * 4 + 3] / 255
}

function maskSoft(mask, x, y) {
  const c = maskAt(mask, x, y)
  if (c > 0.5) return 1
  let best = c
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    best = Math.max(best, maskAt(mask, x + dx, y + dy) * 0.85)
  }
  return best
}

function sampleShape(kind, lx, ly, scale, ux, uy, aisiMask, focusX, focusY) {
  const x = lx / scale
  const y = ly / scale
  const r = Math.hypot(x, y)

  if (kind === 'aisi') {
    return { pull: maskSoft(aisiMask, focusX + lx, focusY + ly), angle: UP }
  }

  if (kind === 'compass') {
    const arms = [
      { a: UP, len: 1.05, w: 0.38 },
      { a: 0, len: 1.05, w: 0.38 },
      { a: Math.PI / 2, len: 1.05, w: 0.38 },
      { a: Math.PI, len: 1.05, w: 0.38 },
    ]
    let best = softBand(r, 0.16)
    let bestA = UP
    for (const arm of arms) {
      const c = Math.cos(arm.a)
      const s = Math.sin(arm.a)
      const along = x * c + y * s
      const across = -x * s + y * c
      if (along < 0 || along > arm.len) continue
      const half = arm.w * (1 - along / arm.len)
      if (Math.abs(across) > half) continue
      const p = 1 - Math.abs(across) / Math.max(0.02, half)
      if (p > best) {
        best = p
        bestA = arm.a
      }
    }
    return { pull: best, angle: best > 0.15 ? bestA : UP }
  }

  if (kind === 'trajectory') {
    // Full-bleed trajectory cone + bold upward curve
    const ox = 0.03
    const oy = 0.84
    const u = (ux - ox) / (1 - ox)

    if (u < -0.02) return { pull: 0, angle: UP }

    const uPos = Math.max(0, u)
    // Wide asymmetric probability cone sweeping from bottom-left to fill the right side
    const centerY = oy - (0.26 * uPos + 0.22 * uPos * uPos)
    const halfTop = 0.025 + 0.76 * Math.pow(uPos, 1.02)
    const halfBot = 0.025 + 0.36 * Math.pow(uPos, 0.92)
    const dy = uy - centerY
    const half = dy < 0 ? halfTop : halfBot
    const normY = Math.abs(dy) / Math.max(0.01, half)
    const tail = u < 0 ? Math.max(0, 1 + u / 0.02) : 1

    // Rich, bold cone core that feathers smoothly into the grid at the outer edges
    const conePull =
      normY < 1.15
        ? Math.min(1, Math.exp(-2.1 * normY * normY) * tail * (0.98 + 0.08 * (1 - uPos * 0.15)))
        : 0
    const fanAngle = Math.atan2(uy - oy, Math.max(0.04, ux - ox))

    // Origin dot ("TODAY")
    const dOrigin = Math.hypot((ux - ox) * 1.55, uy - oy)
    const originPull = softBand(dOrigin, 0.06)

    if (originPull > conePull) {
      return { pull: originPull, angle: UP }
    }
    return { pull: conePull, angle: fanAngle }
  }

  return { pull: 0, angle: UP }
}

/** Global ambient flow — keeps the entire grid alive. */
function ambientField(nx, ny, t) {
  const a =
    Math.sin(nx * 1.6 + t * 0.00035) * 0.55 +
    Math.cos(ny * 1.9 - t * 0.00028) * 0.45 +
    Math.sin((nx + ny) * 1.1 + t * 0.00022) * 0.35
  return a
}

function shapeAtTime(elapsed) {
  let t = ((elapsed % LOOP_MS) + LOOP_MS) % LOOP_MS
  for (let i = 0; i < SEQUENCE.length; i += 1) {
    const step = SEQUENCE[i]
    if (t < step.hold) {
      const next = SEQUENCE[(i + 1) % SEQUENCE.length]
      const fadeStart = Math.max(0, step.hold - FADE_MS)
      if (t < fadeStart) return { a: step.id, b: step.id, mix: 0 }
      // Linear mix so a motion front can sweep evenly through the school
      const mix = (t - fadeStart) / FADE_MS
      return { a: step.id, b: next.id, mix }
    }
    t -= step.hold
  }
  return { a: SEQUENCE[0].id, b: SEQUENCE[0].id, mix: 0 }
}

/** Scene clock — intro converge, then the normal cycle. */
function sceneAtTime(elapsed) {
  if (elapsed < INTRO_MS) {
    return {
      intro: true,
      converge: smootherstep(elapsed / INTRO_MS),
      a: FIRST_SHAPE,
      b: FIRST_SHAPE,
      mix: 0,
    }
  }
  return { intro: false, converge: 1, ...shapeAtTime(elapsed - INTRO_MS) }
}

function hash2(a, b) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Sweeping rearrange front — the school turns as a moving wave, not a fade.
 */
function rearrangeProg(mix, ux, uy, phase) {
  if (mix <= 0.001) return 0
  if (mix >= 0.999) return 1
  const front = (mix * 1.85 - ux * 1.15 - uy * 0.12 - (phase % 1) * 0.06) / 0.52
  return smootherstep(Math.max(0, Math.min(1, front)))
}

/**
 * Intro gather — edges stay loose longer so the field converges inward
 * into the first symbol (Astra-style: sky → form).
 */
function introProg(converge, ux, uy, phase) {
  if (converge <= 0.001) return 0
  if (converge >= 0.999) return 1
  const dist = Math.hypot(ux - 0.5, uy - 0.5)
  const stagger = dist * 0.55 + (phase % 1) * 0.1
  return smootherstep(Math.max(0, Math.min(1, converge * 1.35 - stagger)))
}

export default function HeroVisual({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const g = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rand = makeRand(11)
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false }
    let W = 0
    let H = 0
    let cols = 0
    let rows = 0
    // Grid spacing adapts to the canvas size so narrow (mobile) canvases
    // keep enough columns to form symbols with similar detail to desktop.
    let gap = 6
    let strokeLen = 7.1
    let lineScale = 1
    let cells = []
    let aisiMask = null
    let frame = 0
    let start = performance.now()

    const neighbor = (c, r) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return null
      return cells[r * cols + c]
    }

    const resize = () => {
      const box = canvas.getBoundingClientRect()
      W = box.width
      H = box.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      aisiMask = buildAisiMask(W, H)
      gap = Math.max(3, Math.min(6, Math.min(W, H) / 88))
      strokeLen = gap * 1.1833
      lineScale = gap / 6
      cells = []
      cols = Math.floor(W / gap)
      rows = Math.floor(H / gap)
      const ox = (W - (cols - 1) * gap) / 2
      const oy = (H - (rows - 1) * gap) / 2
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          cells.push({
            c,
            r,
            x: ox + c * gap,
            y: oy + r * gap,
            base: rand() * Math.PI * 2,
            angle: rand() * Math.PI * 2,
            pull: 0,
            phase: rand() * 6.28,
            // Independent haptic personality
            freq: 1.1 + rand() * 2.8,
            freq2: 2.2 + rand() * 3.4,
            fidget: 0.04 + rand() * 0.09,
            stiff: 0.07 + rand() * 0.11,
            damp: 0.16 + rand() * 0.14,
            pullStiff: 0.08 + rand() * 0.1,
            angVel: 0,
            pullVel: 0,
          })
        }
      }
    }

    const draw = (t) => {
      const scene = still
        ? { intro: false, converge: 1, a: FIRST_SHAPE, b: FIRST_SHAPE, mix: 0 }
        : sceneAtTime(t - start)
      const { a, b, mix, intro, converge } = scene
      const cx = W / 2
      const cy = H / 2
      const fx = cx
      const fy = cy
      if (pointer.active) {
        pointer.sx += (pointer.x - pointer.sx) * 0.18
        pointer.sy += (pointer.y - pointer.sy) * 0.18
      }
      const scale = Math.min(W, H) * 0.42
      const reach = Math.min(W, H) * 0.98
      const blending = a !== b
      const gathering = intro && converge < 0.999
      const hoverR = Math.min(W, H) * 0.28
      const showT = t * 0.001

      g.clearRect(0, 0, W, H)
      g.lineCap = 'round'
      // Soft rectangular falloff so the field fills the frame, with a clear edge
      const padX = W * 0.02
      const padY = H * 0.04

      for (const cell of cells) {
        const dxEdge = Math.max(0, padX - Math.min(cell.x, W - cell.x)) / Math.max(1, padX)
        const dyEdge = Math.max(0, padY - Math.min(cell.y, H - cell.y)) / Math.max(1, padY)
        const vis = Math.max(0, 1 - Math.max(dxEdge, dyEdge) ** 1.4)
        if (vis <= 0.04) continue

        // Fixed grid: independent haptic agents; activation rearranges in place
        const lx = cell.x - fx
        const ly = cell.y - fy
        const ux = cell.x / Math.max(1, W)
        const uy = cell.y / Math.max(1, H)
        const prog = blending ? rearrangeProg(mix, ux, uy, cell.phase) : 0
        let rawPull
        let angle

        const midMorph = blending ? Math.sin(prog * Math.PI) : 0
        const flowAng =
          Math.atan2(0.35, 1) +
          Math.sin(uy * 3.2 + showT * 1.4) * 0.45 +
          Math.cos(ux * 2.4 - showT * 0.9) * 0.3

        const nx = (cell.x - cx) / (W * 0.5)
        const ny = (cell.y - cy) / (H * 0.5)
        const amb = ambientField(nx, ny, t)

        if (still) {
          const s = sampleShape(FIRST_SHAPE, lx, ly, scale, ux, uy, aisiMask, fx, fy)
          rawPull = s.pull
          angle = s.angle
        } else if (gathering) {
          // Sweep from loose field directly into the trajectory graph
          const s = sampleShape(FIRST_SHAPE, lx, ly, scale, ux, uy, aisiMask, fx, fy)
          const p = rearrangeProg(converge, ux, uy, cell.phase)
          const sky =
            cell.base +
            Math.sin(showT * 1.2 + cell.phase) * 1.4 +
            amb * 0.6
          const introWave = Math.sin(p * Math.PI)
          rawPull = Math.max(s.pull * p, introWave * 0.52)
          angle = sky + wrap(s.angle - sky) * p + wrap(flowAng - s.angle) * introWave * 0.65
          rawPull = Math.max(rawPull, (1 - p) * (0.14 + 0.08 * Math.sin(showT + cell.phase)))
        } else {
          const sa = sampleShape(a, lx, ly, scale, ux, uy, aisiMask, fx, fy)
          const sb = blending ? sampleShape(b, lx, ly, scale, ux, uy, aisiMask, fx, fy) : sa
          rawPull = sa.pull * (1 - prog) + sb.pull * prog
          angle = sa.angle + wrap(sb.angle - sa.angle) * prog
          if (blending) {
            angle += wrap(flowAng - angle) * midMorph * 0.95
            rawPull = Math.max(rawPull, midMorph * (0.58 + Math.max(sa.pull, sb.pull) * 0.3))
          }
        }

        const near = Math.max(0, 1 - Math.hypot(lx, ly) / reach)
        let pull = rawPull * (0.65 + near * 0.35)

        const ambientPull = gathering
          ? 0.18 + 0.06 * Math.sin(t * 0.0012 + cell.phase)
          : 0.16 + 0.05 * Math.sin(t * 0.0009 + cell.phase)
        if (pull < ambientPull) {
          const m = 1 - pull / (ambientPull + 1e-6)
          angle += wrap(amb - angle) * m * (gathering ? 0.65 : 0.4)
          pull = Math.max(pull, ambientPull)
        }

        // Quiet once a symbol is formed; smoothly ramps up/down with the transition wave
        const gatherAmt = gathering ? 1 - converge : 0
        const motionAmt = Math.max(midMorph, gatherAmt)
        const morphBoost = 0.35 + motionAmt * 1.0
        const fidget =
          Math.sin(showT * cell.freq + cell.phase) * cell.fidget * morphBoost
        const twitch =
          Math.sin(showT * cell.freq2 + cell.base) * 0.05 * morphBoost
        const school =
          (Math.sin(ux * 4.2 + uy * 2.6 + showT * 1.15) * 0.16 +
            Math.cos(ux * 2.1 - uy * 3.4 + showT * 0.85) * 0.12) *
          (0.25 + motionAmt * 0.75)
        const groupPulse =
          0.5 + 0.5 * Math.sin(showT * 0.9 + ux * 2.5 + uy * 2.0)

        // Align with nearby strokes (fish-school flocking)
        let flockX = Math.cos(cell.angle)
        let flockY = Math.sin(cell.angle)
        let flockPull = cell.pull
        let flockN = 1
        const nbrs = [
          neighbor(cell.c - 1, cell.r),
          neighbor(cell.c + 1, cell.r),
          neighbor(cell.c, cell.r - 1),
          neighbor(cell.c, cell.r + 1),
          neighbor(cell.c - 1, cell.r - 1),
          neighbor(cell.c + 1, cell.r + 1),
        ]
        for (const nb of nbrs) {
          if (!nb) continue
          flockX += Math.cos(nb.angle) * 1.15
          flockY += Math.sin(nb.angle) * 1.15
          // Prefer neighbors already in motion
          flockX += Math.cos(nb.angle + nb.angVel * 4) * 0.35
          flockY += Math.sin(nb.angle + nb.angVel * 4) * 0.35
          flockPull += nb.pull
          flockN += 1
        }
        const flockAng = Math.atan2(flockY, flockX)
        const flockAvgPull = flockPull / flockN
        const cohesion = 0.12 + motionAmt * 0.36

        const inFormation = pull > 0.2
        const holding = motionAmt < 0.05 && inFormation
        let livingAngle = inFormation
          ? angle + fidget + twitch + school * (0.15 + motionAmt * 0.95)
          : angle + wrap(amb - angle) * 0.4 + fidget + school * 0.7
        livingAngle += wrap(flockAng - livingAngle) * cohesion
        if (blending) livingAngle += wrap(flowAng - livingAngle) * midMorph * 0.35
        if (gathering) {
          // Drift toward center as the field gathers
          const inward = Math.atan2(cy - cell.y, cx - cell.x)
          livingAngle += wrap(inward - livingAngle) * gatherAmt * 0.25
        }

        // Hold-state glitch — very light shimmer so the mark stays alive, not restless
        let holdGlitchX = 0
        let holdFlash = 0
        if (holding) {
          const tick = Math.floor(showT * 7)
          const g1 = hash2(tick, cell.phase * 6.7 + cell.c * 0.13)
          const g2 = hash2(tick + 2, cell.r * 0.29 + cell.phase)
          if (g1 > 0.88) {
            const crush = Math.PI / (8 + Math.floor(g2 * 3))
            livingAngle = Math.round(livingAngle / crush) * crush
          }
          if (g1 > 0.97) livingAngle += (g2 > 0.5 ? 1 : -1) * 0.12
          if (g2 > 0.96) {
            holdGlitchX = (g1 - 0.5) * 1.2
            holdFlash = 0.04
          }
        }

        // Soft, smooth cursor ripple — wide and gentle
        let hover = 0
        if (pointer.active) {
          const hdx = cell.x - pointer.sx
          const hdy = cell.y - pointer.sy
          const hdist = Math.hypot(hdx, hdy)
          hover = Math.exp(-(hdist * hdist) / (2 * hoverR * hoverR)) * 0.35
          if (hover > 0.015) {
            const tangent = Math.atan2(hdy, hdx) + Math.PI / 2
            const swell = Math.sin(hdist * 0.04 - showT * 1.8) * 0.12
            livingAngle += wrap(tangent - livingAngle) * hover * (0.14 + swell * 0.1)
            pull = Math.min(1, pull + hover * 0.1 * (1 - pull * 0.4))
          }
        }

        pull = pull * (1 - cohesion * 0.35) + flockAvgPull * cohesion * 0.35

        const breath =
          (inFormation ? 0.07 * groupPulse : 0.04 * Math.sin(showT + cell.phase)) *
          (0.9 + 0.1 * Math.sin(showT * cell.freq + cell.phase))
        const targetPull =
          (pull > 0.06 ? Math.pow(pull, 0.82) : Math.max(0.14, pull * 0.55)) * (1 + breath)

        // Kinetic springs — whip while gathering/rearranging; ease smoothly to rest once formed
        const angErr = wrap(livingAngle - cell.angle)
        const restStiff = inFormation ? 0.65 : 0.85
        const stiff = cell.stiff * (restStiff + (1.55 - restStiff) * motionAmt) + hover * 0.04
        const restDamp = cell.damp + (inFormation ? 0.12 : 0.04)
        const damp = restDamp + (cell.damp * 0.65 - restDamp) * motionAmt
        cell.angVel +=
          angErr * stiff +
          angErr * 0.18 * midMorph +
          angErr * 0.12 * gatherAmt
        if (holding && holdFlash > 0) cell.angVel += (hash2(cell.phase, showT) - 0.5) * 0.12
        cell.angVel -= cell.angVel * damp
        const restDecay = inFormation ? 0.95 : 0.985
        cell.angVel *= restDecay + (0.978 - restDecay) * motionAmt
        cell.angle = wrap(cell.angle + cell.angVel)

        const pullErr = targetPull - cell.pull
        const restPullStiff = inFormation ? 0.72 : 0.9
        const restPullDamp = inFormation ? 0.3 : 0.22
        cell.pullVel +=
          pullErr * cell.pullStiff * (restPullStiff + (1.15 - restPullStiff) * motionAmt) -
          cell.pullVel * (restPullDamp + (0.22 - restPullDamp) * motionAmt)
        cell.pull = Math.max(0, cell.pull + cell.pullVel)

        const p = Math.min(1, cell.pull)
        const drama = p * p * (3 - 2 * p)
        const speed = Math.min(1.4, Math.abs(cell.angVel) * 9)
        const light = inFormation ? 0.85 + groupPulse * 0.15 : 0.7
        const len =
          strokeLen *
          (0.55 + drama * 0.65) *
          (1 + breath * 0.5 + speed * (0.1 + 0.35 * midMorph) + hover * 0.06)
        const streak =
          Math.min(2.4, Math.abs(cell.angVel) * 12) * (0.2 + 0.8 * midMorph) * lineScale
        const disp = 1.5 + 3.5 * midMorph
        const sx = cell.x + Math.cos(cell.angle) * cell.angVel * disp + holdGlitchX
        const sy = cell.y + Math.sin(cell.angle) * cell.angVel * disp
        const dx = Math.cos(cell.angle) * (len * 0.5 + streak * 0.3)
        const dy = Math.sin(cell.angle) * (len * 0.5 + streak * 0.3)
        // Idle grid lines = soft crimson; formed symbols = full crimson
        const red = 153
        const gr = Math.round(28 * (1 - drama * 0.85))
        const bl = Math.round(28 * (1 - drama * 0.85))
        const alpha =
          (0.32 + drama * 0.58 + speed * 0.08 * midMorph + holdFlash + hover * 0.04) *
          vis *
          light
        g.strokeStyle = `rgba(${red}, ${gr}, ${bl}, ${Math.min(1, alpha)})`
        g.lineWidth = (0.85 + drama * 0.95 + speed * 0.2 * midMorph) * lineScale
        g.beginPath()
        g.moveTo(sx - dx, sy - dy)
        g.lineTo(sx + dx, sy + dy)
        g.stroke()
      }
    }

    let visible = true
    let running = false
    const loop = (t) => {
      if (!visible) {
        frame = 0
        return
      }
      draw(t)
      frame = requestAnimationFrame(loop)
    }

    const onMove = (ev) => {
      const box = canvas.getBoundingClientRect()
      pointer.x = ev.clientX - box.left
      pointer.y = ev.clientY - box.top
      if (!pointer.active) {
        pointer.sx = pointer.x
        pointer.sy = pointer.y
      }
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }

    let cancelled = false
    const boot = () => {
      if (cancelled) return
      resize()
      start = performance.now()
      if (still) {
        for (const cell of cells) {
          const s = sampleShape(
            FIRST_SHAPE,
            cell.x - W / 2,
            cell.y - H / 2,
            Math.min(W, H) * 0.4,
            cell.x / Math.max(1, W),
            cell.y / Math.max(1, H),
            aisiMask,
            W / 2,
            H / 2,
          )
          cell.pull = s.pull
          cell.angle = s.angle
        }
        draw(0)
      } else {
        running = true
        if (visible) frame = requestAnimationFrame(loop)
      }
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && running && !frame) frame = requestAnimationFrame(loop)
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      if (still) draw(0)
    })
    ro.observe(canvas)
    canvas.style.touchAction = 'pan-y'
    canvas.style.cursor = 'crosshair'
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    if (document.fonts?.ready) document.fonts.ready.then(boot).catch(boot)
    else boot()

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden="true" />
}
