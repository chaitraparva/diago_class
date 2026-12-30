// Original banner artwork, drawn in SVG so it stays sharp on every screen.
const candles = (n, x0, y0, step, rise, w) => Array.from({ length: n }, (_, i) => {
  const up = i % 4 !== 2
  const h = 22 + (i * 37) % 34
  const y = y0 - i * rise - Math.sin(i * 1.3) * 16 - h / 2
  const color = up ? '#2fbf71' : '#e5484d'
  return <g key={i} stroke={color} fill={color}>
    <line x1={x0 + i * step + w / 2} y1={y - 14} x2={x0 + i * step + w / 2} y2={y + h + 14} strokeWidth="2" />
    <rect x={x0 + i * step} y={y} width={w} height={h} rx="2" />
  </g>
})

function Desk() {
  return <>
    <rect x="70" y="70" width="440" height="280" rx="16" fill="#0d0d0d" stroke="#d4af37" strokeWidth="3" />
    {[130, 190, 250].map(y => <line key={y} x1="90" y1={y} x2="490" y2={y} stroke="#262626" />)}
    {candles(17, 100, 290, 23, 9, 12)}
    <path d="M30 352h520l-24 24H54Z" fill="#d4af37" />
    <rect x="440" y="180" width="130" height="240" rx="22" fill="#111" stroke="#f0d78c" strokeWidth="3" />
    <rect x="485" y="192" width="40" height="7" rx="3.5" fill="#333" />
    {candles(6, 454, 330, 18, 11, 9)}
    <rect x="456" y="370" width="45" height="24" rx="12" fill="#2fbf71" /><rect x="509" y="370" width="45" height="24" rx="12" fill="#e5484d" />
  </>
}

function Path() {
  return <>
    {[['Foundations', 60, 320, 110], ['Specialist', 230, 250, 180], ['Advanced', 400, 170, 260]].map(([label, x, y, h], i) => <g key={label}>
      <rect x={x} y={y} width="150" height={h} rx="14" fill="#141414" stroke="#d4af37" strokeWidth="2" />
      <text x={x + 75} y={y + 46} textAnchor="middle" fill="#f0d78c" fontSize="30" fontFamily="Calibri, Carlito, sans-serif" fontWeight="700">0{i + 1}</text>
      <text x={x + 75} y={y + 76} textAnchor="middle" fill="#f6f6f6" fontSize="17" fontFamily="Calibri, Carlito, sans-serif">{label}</text>
    </g>)}
    <path d="M40 280C180 250 290 190 530 70" fill="none" stroke="#f0d78c" strokeWidth="9" strokeLinecap="round" />
    <path d="M490 56l66-6-28 60Z" fill="#f0d78c" />
  </>
}

export default function BannerArt({ type }) {
  return (
    <div className="banner-art" aria-hidden="true">
      {type === 'mentor'
        ? <img src="/logo-mark.png" alt="" />
        : <svg viewBox="0 0 600 440">{type === 'desk' ? <Desk /> : <Path />}</svg>}
    </div>
  )
}
