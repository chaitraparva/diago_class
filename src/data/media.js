// Stock media used across the site (placeholders until the academy shares its own).
// Photos: Unsplash (free licence, hotlinked as Unsplash recommends).
// Videos: Mixkit (free licence).

export const img = (id, w = 900, h) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`

export const P = {
  chartDark: 'photo-1611974789855-9c2a0a7236a3',
  multiScreens: 'photo-1767424412548-1a1ac7f4b9bc',
  candleDark: 'photo-1689732888407-310424e3a372',
  traderTablet: 'photo-1768055104929-cf2317674a80',
  traderScreens: 'photo-1768055105681-7d2096c5165f',
  phoneChart: 'photo-1645226880663-81561dcab0ae',
  tabletCandle: 'photo-1767424196045-030bbde122a4',
  tabletTouch: 'photo-1768242079046-c9c633187db1',
  graphTrend: 'photo-1745270917331-787c80129680',
  laptopChart: 'photo-1614028674026-a65e31bfd27c',
  stylusChart: 'photo-1748609700323-483a007ed311',
  typingCharts: 'photo-1766218329569-53c9270bb305',
  btcChart: 'photo-1590283603385-17ffb3a7f29f',
  goldStack: 'photo-1610375461246-83df859d849d',
  goldBars: 'photo-1762463176312-1757d5125c85',
  goldCoins: 'photo-1624365169364-0640dd10e180',
  goldPattern: 'photo-1762463176319-8416bf1e6a8e',
  meeting: 'photo-1517245386807-bb43f82c33c4',
  presentation: 'photo-1758691737182-d42aefd6dee8',
  presenter: 'photo-1758691736433-4078b93abd72',
  officeMeet: 'photo-1758691737568-a1572060ce5a',
  laptops: 'photo-1573164574572-cb89e39749b4',
  lecture: 'photo-1758270704262-ecc82b23dc37',
  lectureHall: 'photo-1758270705067-0d7edee57af0',
  classroom: 'photo-1524178232363-1fb2b075b655',
  headphones: 'photo-1513258496099-48168024aec0',
  deskNotes: 'photo-1758874383169-36e9a554a607',
  bookLaptop: 'photo-1501504905252-473c47e087f8',
  teamLaptop: 'photo-1522071820081-009f0129c71c',
  teamCelebrate: 'photo-1758691737138-7b9b1884b1db',
  huddle: 'photo-1758873268933-e0765262e58d',
  unity: 'photo-1600880292089-90a7e086ee0c',
  twoColleagues: 'photo-1758876202919-4d2fbedcf23d',
  womenLaptop: 'photo-1527689368864-3a821dbccc34',
  selfie: 'photo-1758275557354-00904e39c6da',
  selfie2: 'photo-1758272133803-1cbb513689ca',
  // portraits
  founder: 'photo-1742981365880-698cfb84492d',
  founderOffice: 'photo-1771244702701-6c9edac63255',
  m1: 'photo-1560250097-0b93528c311a',
  m2: 'photo-1624797432677-6f803a98acb3',
  m3: 'photo-1589386417686-0d34b5903d23',
  m4: 'photo-1770510067230-1059f0776b3a',
  m5: 'photo-1712425718137-491250cfde88',
  m6: 'photo-1676989880361-091e12efc056',
  w1: 'photo-1573496359142-b8d87734a5a2',
  w2: 'photo-1573496799515-eebbb63814f2',
  w3: 'photo-1573497019236-17f8177b81e8',
  w4: 'photo-1765005204058-10418f5123c5',
  w5: 'photo-1573496527892-904f897eb744',
  w6: 'photo-1627161683077-e34782c24d81',
}

// Mixkit clips
const mk = id => ({ src: `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`, poster: `https://assets.mixkit.co/videos/${id}/${id}-thumb-720-0.jpg` })
export const V = {
  profit: mk(47012), analyst: mk(47214), trend: mk(9607), glasses: mk(47792), closeChart: mk(47016),
  tablet: mk(45706), online: mk(47213), realtime: mk(47796), forexBoard: mk(47006), floating: mk(14114),
  software: mk(5454), live: mk(47018), scrolling: mk(45707), finance: mk(46990), hud: mk(5462),
  growth: mk(5396), prices: mk(45708), womanTablet: mk(45661), ladyGlasses: mk(45663),
  bullion: mk(2861), coins: mk(38406), ingots: mk(2862), goldBlocks: mk(32874), goldParticles: mk(14154), teacher: mk(10443),
}

// course photos + preview clips by course id
export const COURSE_MEDIA = {
  'stock-market-foundations': { photo: P.meeting, video: V.trend },
  'candlestick-trading-mastery': { photo: P.candleDark, video: V.closeChart },
  'capital-risk-management': { photo: P.stylusChart, video: V.analyst },
  'technical-analysis-pro': { photo: P.traderScreens, video: V.live },
  'futures-options-fundamentals': { photo: P.tabletCandle, video: V.prices },
  'forex-currency-markets': { photo: P.multiScreens, video: V.forexBoard },
  'gold-oil-commodities': { photo: P.goldStack, video: V.bullion },
  'trading-psychology-journaling': { photo: P.deskNotes, video: V.ladyGlasses },
  'algo-trading-python': { photo: P.typingCharts, video: V.software },
}
const FALLBACK = [P.laptopChart, P.traderTablet, P.graphTrend, P.presentation, P.phoneChart]
export const courseMedia = (id = '') => COURSE_MEDIA[id] || { photo: FALLBACK[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % FALLBACK.length], video: V.realtime }

export const TESTI = [
  { name: 'Ananya R.', role: 'IT professional · Bengaluru', photo: P.w1, video: V.womanTablet, head: '3 Months', sub: 'to a written trading plan', course: 'Stock Market Foundations', quote: 'A structured way to understand Indian and international markets. The lessons are short and easy to follow.' },
  { name: 'Karthik S.', role: 'Engineering student · Mysuru', photo: P.m3, video: V.analyst, head: '62 Lessons', sub: 'completed in one term', course: 'Candlestick Trading Mastery', quote: 'The candlestick course finally made charts make sense to me.' },
  { name: 'Meera P.', role: 'Business owner · Chennai', photo: P.w3, video: V.ladyGlasses, head: '1% Rule', sub: 'risk on every trade now', course: 'Capital & Risk Management', quote: 'I like that every lesson starts with risk. It changed how I think about trading.' },
]

export const TEAM = [
  { name: 'Founder Name', role: 'Founder & Lead Educator', photo: P.founder },
  { name: 'Mentor Name', role: 'Equity & Derivatives', photo: P.m2 },
  { name: 'Mentor Name', role: 'Forex & Commodities', photo: P.w2 },
  { name: 'Mentor Name', role: 'Technical Analysis', photo: P.m1 },
  { name: 'Mentor Name', role: 'Risk & Psychology', photo: P.w4 },
  { name: 'Team Member', role: 'Learner Support', photo: P.m4 },
]

export const BLOG_PHOTOS = [P.traderScreens, P.chartDark, P.goldBars, P.tabletTouch, P.multiScreens, P.laptopChart, P.phoneChart, P.graphTrend, P.btcChart, P.stylusChart, P.goldCoins, P.typingCharts]
export const blogPhoto = (id = '', i = 0) => BLOG_PHOTOS[([...String(id)].reduce((n, c) => n + c.charCodeAt(0), 0) + i) % BLOG_PHOTOS.length]
