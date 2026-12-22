import { useEffect, useState } from 'react'

interface Flake {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  blur: boolean
}

function generateFlakes(count: number): Array<Flake> {
  return Array.from({ length: count }, (_, i) => {
    const size = 2 + Math.random() * 4
    return {
      id: i,
      left: Math.random() * 100,
      size,
      duration: 10 + Math.random() * 14,
      delay: Math.random() * -20,
      drift: (Math.random() - 0.5) * 120,
      opacity: 0.35 + Math.random() * 0.5,
      blur: size > 4.5,
    }
  })
}

export default function SnowOverlay() {
  const [flakes, setFlakes] = useState<Array<Flake> | null>(null)

  useEffect(() => {
    setFlakes(generateFlakes(60))
  }, [])

  if (!flakes) return null

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="absolute top-[-5%] rounded-full bg-white"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              filter: f.blur ? 'blur(1px)' : undefined,
              animation: `snowfall ${f.duration}s linear ${f.delay}s infinite`,
              '--drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
