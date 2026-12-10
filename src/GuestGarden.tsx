import { useState } from 'react'

export type GuestMessage = { id: string; name: string; message: string; avatar?: string | null }

const hairColors = ['#382827', '#704735', '#a16a41', '#292b42']
const outfitColors = ['#976080', '#557d70', '#575e99', '#ab693e', '#53607a', '#847048']
const feminineHair = [
  'M6 1h8v2h3v10h-2V8h-2V6H7v2H5v5H3V3h3z',
  'M9 0h5v2h2v2h2v5h-3V7h-3V5H8v2H5v4H3V5h2V3h4z',
  'M5 1h10v2h2v4h2v7h-3v2h-3v-4h2V8h-2V6H7v2H5v4h2v4H4v-2H1V7h2V3h2z',
  'M6 1h10v3h2v6h-3V8h-4V6H8v2H5v3H3V4h3zM15 11h3v6h-3z',
]
const masculineHair = [
  'M6 2h10v2h2v6h-3V8h-4V6H8v2H5v3H3V4h3z',
  'M6 2h2V0h7v2h2v3h1v6h-3V8h-2V6H7v2H5v2H3V5h3z',
  'M5 2h3V1h5v1h4v2h2v6h-4V8h-2V7H7v1H5v2H2V4h3z',
  'M5 1h10v2h3v8h-3V8h-2V6h-3V5H7v2H5v4H3V3h2z',
]
const skirt = 'M5 13h10v5h1v4H4v-4h1z'
const trousers = 'M5 13h10v9h-4v-3H9v3H5z'
const feminineOutfits = [
  { body: skirt, detail: 'M7 13h6v2H7zm-2 5h10v1H5z' },
  { body: trousers, detail: 'M6 13h2v2h1v4H7v-3H6zm6 0h2v3h-1v3h-2v-4h1z' },
  { body: 'M4 13h12v4h-2v5H6v-5H4z', detail: 'M6 13h8v2h-3v4H9v-4H6z' },
  { body: 'M6 13h8v4h2v5H4v-5h2z', detail: 'M6 16h8v1H6zm-1 3h10v1H5z' },
  { body: trousers, detail: 'M7 13h6v2h-2v4H9v-4H7zm6 4h2v1h-2z' },
  { body: 'M5 13h10v4h1v3h-2v2h-3v-2H9v2H6v-2H4v-3h1z', detail: 'M8 13h4v2h-1v3H9v-3H8zm-2 5h2v1H6z' },
]
const masculineOutfits = [
  { body: trousers, detail: 'M7 13h6v2h-2v4H9v-4H7zm6 4h2v1h-2z' },
  { body: trousers, detail: 'M6 13h2v2h1v4H7v-3H6zm6 0h2v3h-1v3h-2v-4h1z' },
  { body: 'M4 13h12v4h-2v5h-3v-4H9v4H6v-5H4z', detail: 'M6 13h8v2h-3v4H9v-4H6z' },
  { body: trousers, detail: 'M7 13h2v1h2v-1h2v3H7zm2 4h2v2H9z' },
  { body: 'M5 13h10v4h1v3h-2v2h-3v-2H9v2H6v-2H4v-3h1z', detail: 'M8 13h4v2h-1v3H9v-3H8zm-2 5h2v1H6z' },
  { body: trousers, detail: 'M6 13h8v2H6zm1 4h6v1H7zm2 2h2v1H9z' },
]
const lanes = [
  ['24%', '41%'], ['76%', '41%'],
  ['24%', '65%'], ['76%', '65%'],
  ['24%', '89%'], ['76%', '89%'],
]
const aisleFlowers = [35, 41, 47, 53, 59, 65, 71, 77, 83, 89, 95]

const zelkovaLeaves = [
  [4, 30, 34, 24], [18, 17, 39, 29], [38, 9, 42, 29],
  [66, 14, 34, 25], [84, 26, 33, 27], [71, 32, 33, 23],
  [43, 29, 32, 22], [13, 41, 28, 20],
]

function Zelkova({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg className={`guest-garden__zelkova${mirrored ? ' guest-garden__zelkova--right' : ''}`}
      viewBox="0 0 120 108" aria-hidden="true" shapeRendering="crispEdges">
      <ellipse cx="58" cy="101" rx="44" ry="6" fill="#567d4e" opacity=".48" />
      <path fill="#52493e" d="M32 101l14-7 4-15-1-10-14-10-12-2-9-9 9-2 7 5 12 3 9 6-1-13-6-12 7-4 8 15 2 10 7-10 2-16 8 2-2 15 11-6 16-4 3 7-14 6-15 9-7 13 1 17 4 5 13 7H69l-9-5-7 5z" />
      <path fill="#80715c" d="M44 97l10-7 2-19-4-8-13-9 9 4 11 9 9-13 9-6-7 9-7 15-2 18 5 7-8-4-7 5z" />
      <path fill="#a5967a" d="M54 79h5v5h-5zm11-14h4v5h-4zM50 91h5v4h-5zm-17-37h5v2h-5z" />
      {zelkovaLeaves.map(([x, y, width, height], index) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${width / 36} ${height / 26})`}>
          <path fill="#365a3c" d="M0 10h4V6h6V2h9V0h9v3h5v5h3v10h-4v5h-7v3H10v-3H5v-4H0z" />
          <path fill={index % 2 ? '#6b9452' : '#567e45'} d="M4 10h4V6h9V3h10v3h5v5h2v6h-6v4H15v2H9v-5H4z" />
          <path fill="#99b46b" d="M9 9h6V6h9v4h-6v3H9zm15 6h4v3h-4zM7 15h4v3H7z" />
        </g>
      ))}
    </svg>
  )
}

function GardenSeating({ umbrella = false }: { umbrella?: boolean }) {
  return (
    <svg viewBox="0 0 112 76" aria-hidden="true" shapeRendering="crispEdges">
      <ellipse cx="56" cy="65" rx="52" ry="10" fill="#557849" opacity=".28" />
      <path fill="#e9e5d4" d="M7 44h18v10H7zm80 0h18v10H87zM23 62h18v9H23zm48 0h18v9H71z" />
      <path fill="#fffdf2" d="M6 41h20v4H6zM86 41h20v4H86zM22 59h20v4H22zm48 0h20v4H70zM8 47h4v13H8zm13 0h4v13h-4zm67 0h4v13h-4zm13 0h4v13h-4zM24 64h4v10h-4zm13 0h4v10h-4zm35 0h4v10h-4zm13 0h4v10h-4z" />
      <path fill="#d8d1b4" d="M32 42h48v20H32z" />
      <path fill="#f7f1dd" d="M32 41h48v15h-6v7H38v-6h-6z" />
      <path fill="#fffdf2" d="M37 34h38v4h6v9h-7v4H38v-4h-7v-9h6z" />
      {umbrella ? (
        <>
          <path fill="#bba17c" d="M54 13h4v30h-4z" />
          <path fill="#ded4b9" d="M13 22h86v6H13z" />
          <path fill="#fffaf0" d="M50 4h12v3h10v4h11v4h10v5h6v4H13v-4h6v-5h10v-4h11V7h10z" />
          <path fill="#eee4c9" d="M51 8h4v4h-4v5h-6v7H33v-4h7v-5h6v-4h5zm10 0h-4v4h4v5h6v7h12v-4h-7v-5h-6v-4h-5z" />
        </>
      ) : (
        <path fill="#839765" d="M49 39h14v5H49z" />
      )}
      {!umbrella && <path fill="#db9b9c" d="M50 34h4v5h-4zm5-3h5v6h-5zm5 4h4v5h-4z" />}
    </svg>
  )
}

export function GuestAvatar({ avatar, wedding }: { avatar: string; wedding?: 'bride' | 'groom' }) {
  const [style, variant] = avatar.split(':')
  const index = Number(variant) || 0
  const hair = hairColors[index % hairColors.length]
  const outfitIndex = Math.floor(index / hairColors.length) % outfitColors.length
  const outfit = wedding === 'bride' ? '#fff7e4' : wedding === 'groom' ? '#2f3548' : outfitColors[outfitIndex]
  const skin = wedding === 'groom' ? '#edc4a7' : wedding === 'bride' ? '#f3cdb9' : ['#f5cfad', '#e8b28e', '#bd805b'][index % 3]
  const feminine = style === 'woman'
  const guestOutfit = (feminine ? feminineOutfits : masculineOutfits)[outfitIndex]
  const hairPath = wedding === 'bride' ? 'M6 1h8v2h3v12H3V3h3z'
    : wedding === 'groom' ? 'M6 2h9v2h2v8H3V4h3z'
      : (feminine ? feminineHair : masculineHair)[index % hairColors.length]

  return (
    <svg className="guest-avatar" viewBox="0 0 20 25" shapeRendering="crispEdges" aria-hidden="true">
      <ellipse cx="10" cy="24" rx="8" ry="1" fill="#283c36" opacity=".26" />
      {wedding === 'bride' && <path fill="#f4e6f2" d="M4 4h12v3h2v13h-3V9H5v11H2V7h2z" />}
      <path fill={hair} d={hairPath} />
      <path fill={skin} d="M5 8h2V6h6v2h2v5H5zM3 16h2v3H3zM15 16h2v3h-2z" />
      <path fill="#342b33" d="M6 9h1v2H6zm7 0h1v2h-1zM5 22h4v2H5zm6 0h4v2h-4z" />
      <path fill="#b7676b" d="M9 11h2v1H9z" />
      <path fill={outfit} d={wedding ? feminine ? skirt : trousers : guestOutfit.body} />
      <path fill="#fff3da" d={wedding === 'bride' ? 'M5 17h10v1H5zM14 4h2v2h-2z'
        : wedding === 'groom' ? 'M8 13h4v2h-1v3H9v-3H8z' : guestOutfit.detail} />
      {wedding === 'bride' && <path fill="#c57792" d="M13 4h3v2h-3zM12 16h4v3h-4z" />}
      {wedding === 'groom' && <path fill="#ad6879" d="M8 13h1v1h2v-1h1v3H8zM13 16h1v1h-1z" />}
    </svg>
  )
}

export function GuestGarden({ messages }: { messages: GuestMessage[] }) {
  const [page, setPage] = useState(0)
  const totalPages = Math.max(1, Math.ceil(messages.length / lanes.length))
  const currentPage = Math.min(page, totalPages - 1)
  const visible = messages.slice(currentPage * lanes.length, (currentPage + 1) * lanes.length)

  return (
    <div className="guest-garden">
      <div className="guest-garden__map" role="group" aria-label="축하 정원">
        <Zelkova />
        <Zelkova mirrored />
        <div className="guest-garden__path" aria-hidden="true" />
        <div className="guest-garden__stage">
          <div className="guest-garden__arch" aria-hidden="true">
            <span className="guest-garden__stage-heart">♥</span>
            <span className="guest-garden__garland guest-garden__garland--left" />
            <span className="guest-garden__garland guest-garden__garland--right" />
          </div>
          <div className="guest-garden__couple">
            <div><GuestAvatar avatar="man:8" wedding="groom" /><span>정진</span></div>
            <div><GuestAvatar avatar="woman:5" wedding="bride" /><span>수빈</span></div>
          </div>
        </div>
        <div className="guest-garden__seating" aria-hidden="true">
          <GardenSeating umbrella />
          <GardenSeating umbrella />
          <GardenSeating />
          <GardenSeating />
        </div>
        {aisleFlowers.map((y, index) => (
          <div key={y} className="guest-garden__flower-row" style={{ top: `${y}%` }} aria-hidden="true">
            <span className="guest-garden__flower" style={{ translate: `${index % 3 - 1}px` }} />
            <span className="guest-garden__flower" style={{ translate: `${1 - index % 3}px` }} />
          </div>
        ))}
        {visible.map((entry, index) => (
          <div
            className="guest-garden__walker"
            key={entry.id}
            style={{ left: lanes[index][0], top: lanes[index][1], animationDelay: `-${index * 1.7}s` }}
          >
            <p className="guest-garden__bubble" tabIndex={0} aria-label={`${entry.name}님의 축하 메시지`}>{entry.message}</p>
            <div className="guest-garden__walker-avatar">
              <GuestAvatar avatar={entry.avatar ?? `man:${entry.id.charCodeAt(0) % 24}`} />
              <span>{entry.name}</span>
            </div>
          </div>
        ))}
        {messages.length === 0 && <p className="guest-garden__empty">첫 축하 메시지로 정원을 채워 주세요.</p>}
      </div>
      {totalPages > 1 && (
        <div className="guest-garden__pages">
          <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>이전</button>
          <span>{currentPage + 1} / {totalPages}</span>
          <button type="button" disabled={currentPage === totalPages - 1} onClick={() => setPage(currentPage + 1)}>다음</button>
        </div>
      )}
    </div>
  )
}
