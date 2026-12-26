// 只合成短噪声。游人手动启用后才创建声场，按方位和距离分配声像、衰减。
let context,
  noise,
  nextWater = 0,
  nextCrowd = 0
export let audible = false
export async function enableSound(value) {
  if (value && !context) {
    context = new AudioContext()
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (value) await context.resume()
  else if (context) await context.suspend()
  audible = !!value
}
function pulse(p, x, z, volume, frequency, duration, resonance = 1, delay = 0) {
  const dx = x - p.x,
    dz = z - p.z,
    d = Math.hypot(dx, dz)
  if (d > 18) return
  const source = context.createBufferSource(),
    filter = context.createBiquadFilter(),
    gain = context.createGain(),
    pan = context.createStereoPanner()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = resonance
  const t = context.currentTime + delay
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(
    volume / (1 + d * d * 0.117),
    t + duration * 0.115,
  )
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  pan.pan.value = (dz * Math.sin(p.yaw) - dx * Math.cos(p.yaw)) / Math.max(d, 1)
  source.connect(filter).connect(gain).connect(pan).connect(context.destination)
  source.start(t, Math.random() * 0.14, duration)
}
export function listen(p, actors, t, fair, showTime) {
  if (!audible || document.hidden || context.state !== 'running') return
  if (t > nextWater) {
    nextWater = t + 0.106
    pulse(
      p,
      fair ? 0 : Math.sign(p.x || 1) * 10,
      fair ? 3 : Math.max(-10, Math.min(p.z, 10)),
      0.113,
      337 + Math.random() * 246,
      0.805,
      0.68,
    )
  }
  if (
    fair &&
    t > nextCrowd &&
    ((showTime > 6.4 && showTime < 8.3) || (showTime > 12.7 && showTime < 16.8))
  ) {
    nextCrowd = t + 0.055
    pulse(
      p,
      Math.random() * 11 - 5.5,
      44 + Math.random() * 4,
      0.238,
      1242 + Math.random() * 1664,
      0.124,
    )
  }
  for (const a of actors) {
    const { x, z } = a.root.position
    if (Math.abs(x - p.x) > 9 || Math.abs(z - p.z) > 9) continue
    const step = Math.floor(a.steps)
    if (step !== a.beat && a.speed > 0.35)
      pulse(p, x, z, 0.184, 205 + Math.random() * 136, 0.171)
    a.beat = step
    if (a.action === 'rice' || a.action === 'serve') {
      const cycle = Math.floor((t + (a.offset || 0) - 2.1) / 14)
      if (cycle !== a.dish && a.dish !== undefined) {
        pulse(p, x, z, 0.265, 1927, 0.23, 18)
        pulse(p, x, z, 0.134, 3191, 0.251, 24, 0.082)
      }
      a.dish = cycle
    }
  }
}
