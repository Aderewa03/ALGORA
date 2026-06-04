import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts'
import './ComparisonChart.css'

// data: [{ name: 'Comparisons', Bubble: 120, Quick: 34 }, { name: 'Swaps', ... }]
// bars: [{ key: 'Bubble', color: '#a78bfa' }, { key: 'Quick', color: '#2dd4bf' }]
export default function ComparisonChart({ title, data, bars }) {
  return (
    <div className="cmp-chart">
      {title && <h4 className="cmp-chart-title">{title}</h4>}
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#9aa3b2', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#9aa3b2', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
            contentStyle={{
              background: 'rgba(20, 23, 32, 0.95)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 10,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
            }}
            labelStyle={{ color: '#f3f4f6' }}
          />
          <Legend
            wrapperStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#aab2c0' }}
          />
          {bars.map((b) => (
            <Bar key={b.key} dataKey={b.key} fill={b.color} radius={[6, 6, 0, 0]} maxBarSize={56} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}