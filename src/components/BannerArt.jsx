// Original banner artwork, drawn in SVG so it stays sharp on every screen.
const gold = <linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#b8891a" /><stop offset=".5" stopColor="#fff1b0" /><stop offset="1" stopColor="#d4af37" /></linearGradient>
const heights = [58, 72, 64, 88, 80, 104, 96, 122, 112, 140, 132, 164, 186]

function Desk() {
  const line = heights.map((h, i) => `${i ? 'L' : 'M'}${40 + i * 36.6} ${312 - h}`).join(' ')
  return <>
    <rect x="8" y="30" width="504" height="340" rx="26" fill="#101010" stroke="url(#g)" strokeWidth="2" />
    <text x="40" y="76" fill="#f4f1e6" fontSize="22" fontWeight="700">Chart study</text>
    <text x="40" y="100" fill="#a7a49b" fontSize="14">Illustrative example</text>
    <rect x="404" y="58" width="76" height="30" rx="15" fill="#2fd36b22" />
    <text x="442" y="78" textAnchor="middle" fill="#2fd36b" fontSize="14" fontWeight="700">Practice</text>
    {[150, 200, 250, 300].map(y => <line key={y} x1="40" y1={y} x2="480" y2={y} stroke="#ffffff14" />)}
    <path d={`${line} L479 320 L40 320 Z`} fill="url(#area)" />
    <path d={line} fill="none" stroke="url(#g)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    {heights.map((h, i) => <rect key={i} x={34 + i * 36.6} y={348 - h / 6} width="12" height={h / 6} rx="3" fill={i % 4 === 2 ? '#ff6b6f' : '#2fd36b'} />)}
    <circle cx="479" cy="126" r="8" fill="#fff1b0" stroke="#d4af37" strokeWidth="4" />
  </>
}

function Path() {
  return <>
    {[['01', 'Foundations', 'Start free', 30, 40], ['02', 'Specialist', 'Technical and fundamental', 70, 160], ['03', 'Advanced', 'Scenario planning', 110, 280]].map(([n, title, sub, x, y]) => <g key={n}>
      <rect x={x} y={y} width="380" height="96" rx="22" fill="#101010" stroke="#d4af3766" />
      <circle cx={x + 52} cy={y + 48} r="28" fill="url(#g)" />
      <text x={x + 52} y={y + 55} textAnchor="middle" fill="#1a1400" fontSize="19" fontWeight="700">{n}</text>
      <text x={x + 100} y={y + 43} fill="#f4f1e6" fontSize="24" fontWeight="700">{title}</text>
      <text x={x + 100} y={y + 70} fill="#a7a49b" fontSize="16">{sub}</text>
    </g>)}
  </>
}

export default function BannerArt({ type }) {
  return (
    <div className="banner-art" aria-hidden="true">
      {type === 'mentor'
        ? <img src="/logo-mark.png" alt="" />
        : <svg viewBox="0 0 520 400" fontFamily="Calibri, Carlito, sans-serif">
            <defs>{gold}<linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d4af37" stopOpacity=".35" /><stop offset="1" stopColor="#d4af37" stopOpacity="0" /></linearGradient></defs>
            {type === 'desk' ? <Desk /> : <Path />}
          </svg>}
    </div>
  )
}
