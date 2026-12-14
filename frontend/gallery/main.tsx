import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CloudSun, Sparkles, Telescope } from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Button, Dialog, Field, Navigation, Tabs } from '../src'
import './gallery.css'

const week = [
  { day: 'Mon', clouds: 8, rain: 4 },
  { day: 'Tue', clouds: 17, rain: 6 },
  { day: 'Wed', clouds: 11, rain: 1 },
  { day: 'Thu', clouds: 23, rain: 9 },
  { day: 'Fri', clouds: 19, rain: 3 },
  { day: 'Sat', clouds: 32, rain: 12 },
  { day: 'Sun', clouds: 26, rain: 7 },
]

function Forecast({ rain = false }) {
  const Chart = rain ? BarChart : AreaChart
  return (
    <ResponsiveContainer width="100%" height={225}>
      <Chart data={week} margin={{ top: 14, right: 16 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5" />
        <XAxis dataKey="day" stroke="var(--muted)" tickLine={false} axisLine={false} />
        <YAxis width={32} stroke="var(--muted)" tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: 'var(--surface-2)' }} contentStyle={{ background: 'var(--surface)' }} />
        {rain
          ? <Bar dataKey="rain" name="Rain (mm)" fill="var(--accent)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
          : <Area dataKey="clouds" name="Clouds" type="monotone" stroke="var(--accent)"
              strokeWidth={3} dot={{ r: 4, fill: 'var(--surface)' }} fill="var(--accent)"
              fillOpacity={0.16} isAnimationActive={false} />}
      </Chart>
    </ResponsiveContainer>
  )
}

function Sky() {
  return (
    <svg viewBox="0 0 400 250" aria-hidden="true">
      <circle cx="268" cy="98" r="75" fill="#ffcd62" />
      <circle cx="268" cy="98" r="88" fill="none" stroke="#ffcd62" strokeWidth="9" strokeDasharray="3 20" />
      <g className="cloud">
        <path fill="#fff" d="M90 197a42 42 0 1 1 8-83 68 68 0 0 1 130-4 45 45 0 1 1 15 87Z" />
        <g fill="#292638">
          <ellipse cx="137" cy="140" rx="5" ry="8" />
          <ellipse cx="192" cy="140" rx="5" ry="8" />
        </g>
        <path d="M154 151q10 13 21 0" stroke="#292638" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M119 156h9m73 0h9" stroke="#ffa499" strokeWidth="9" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function Badge() {
  const [name, setName] = useState('Cirrus')
  return (
    <section id="badge">
      <small>03 / Controls</small>
      <h2>Spotter badge</h2>
      <div className="pass">
        <Telescope size={54} aria-hidden />
        <strong>{name.trim() || 'Guest'}</strong>
        Sky watcher · № 042
      </div>
      <Dialog trigger="Edit badge" title="Spotter badge" description="Your badge updates as you type.">
        <Field label="Call sign" value={name} onChange={event => setName(event.target.value)}
          maxLength={16} hint="Up to 16 characters" error={!name.trim() ? 'Using Guest until you enter a name' : undefined} />
      </Dialog>
    </section>
  )
}

function Club() {
  const [count, setCount] = useState(0)
  return (
    <main>
      <header>
        <b><CloudSun aria-hidden /> House Theme</b>
        <Navigation label="Showcase" links={[
          { label: 'Sky', href: '#sky' }, { label: 'Week', href: '#week' }, { label: 'Badge', href: '#badge' },
        ]} />
      </header>
      <section id="sky">
        <div>
          <small>01 / Type & motion</small>
          <h1>Cloud Club</h1>
          <p>Count the clouds. Chase a little sunshine.</p>
          <Button variant="outline" onClick={() => setCount(count + 1)}>
            <Sparkles size={18} aria-hidden />Spot a cloud · {count}
          </Button>
        </div>
        <Sky />
      </section>
      <div className="grid">
        <section id="week">
          <small>02 / Recharts</small>
          <h2>Seven days of sky</h2>
          <Tabs label="Observations" items={[
            { value: 'clouds', label: 'Clouds', content: <Forecast /> },
            { value: 'rain', label: 'Rain (mm)', content: <Forecast rain /> },
          ]} />
        </section>
        <Badge />
      </div>
      <footer>Outfit headings · Inter body · Fictional observations</footer>
    </main>
  )
}

document.querySelector('details')!.open = true
createRoot(document.getElementById('root')!).render(<Club />)
