import { useState } from 'react'

export type GuestMessage = { id: string; name: string; message: string; avatar?: string | null }

const hairColors = ['#382827', '#704735', '#a16a41', '#292b42']
const outfitColors = ['#976080', '#557d70', '#575e99', '#ab693e', '#53607a', '#847048']
const lanes = [
  ['24%', '41%'], ['76%', '41%'],
  ['24%', '65%'], ['76%', '65%'],
  ['24%', '89%'], ['76%', '89%'],
]
const flowers = [[10, 15], [86, 17], [16, 53], [84, 56], [6, 77], [94, 79], [37, 36], [63, 36], [37, 65], [63, 65], [37, 96], [63, 96]]

export function GuestAvatar({ avatar, wedding }: { avatar: string; wedding?: 'bride' | 'groom' }) {
  const [style, variant] = avatar.split(':')
  const index = Number(variant) || 0
  const hair = hairColors[index % hairColors.length]
  const outfit = wedding === 'bride' ? '#fff7e4' : wedding === 'groom' ? '#2f3548' : outfitColors[Math.floor(index / hairColors.length) % outfitColors.length]
  const skin = wedding === 'groom' ? '#edc4a7' : wedding === 'bride' ? '#f3cdb9' : ['#f5cfad', '#e8b28e', '#bd805b'][index % 3]
  const dress = style === 'woman'

  return (
    <svg className="guest-avatar" viewBox="0 0 20 25" shapeRendering="crispEdges" aria-hidden="true">
      <ellipse cx="10" cy="24" rx="8" ry="1" fill="#283c36" opacity=".26" />
      {wedding === 'bride' && <path fill="#f4e6f2" d="M4 4h12v3h2v13h-3V9H5v11H2V7h2z" />}
      <path fill={hair} d={dress ? 'M6 1h8v2h3v12H3V3h3z' : 'M6 2h9v2h2v8H3V4h3z'} />
      <path fill={skin} d="M5 8h2V6h6v2h2v5H5zM3 16h2v3H3zM15 16h2v3h-2z" />
      <path fill="#342b33" d="M6 9h1v2H6zm7 0h1v2h-1zM5 22h4v2H5zm6 0h4v2h-4z" />
      <path fill="#b7676b" d="M9 11h2v1H9z" />
      <path fill={outfit} d={dress ? 'M5 13h10v5h1v4H4v-4h1z' : 'M5 13h10v9h-4v-3H9v3H5z'} />
      <path fill="#fff3da" d={dress ? 'M5 17h10v1H5zM14 4h2v2h-2z' : 'M8 13h4v2h-1v3H9v-3H8z'} />
      {wedding === 'bride' && <path fill="#c57792" d="M13 4h3v2h-3zM12 16h4v3h-4z" />}
      {wedding === 'groom' && <path fill="#ad6879" d="M8 13h1v1h2v-1h1v3H8zM13 16h1v1h-1z" />}
    </svg>
  )
}

export function GuestGarden({ messages }: { messages: GuestMessage[] }) {
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState<string>()
  const totalPages = Math.max(1, Math.ceil(messages.length / lanes.length))
  const currentPage = Math.min(page, totalPages - 1)
  const visible = messages.slice(currentPage * lanes.length, (currentPage + 1) * lanes.length)
  const active = visible.find(entry => entry.id === openId) ?? visible[0]

  return (
    <div className="guest-garden">
      <div className="guest-garden__map" role="group" aria-label="축하 정원">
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
        <div className="guest-garden__decor" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        {flowers.map(([x, y]) => (
          <span key={`${x}-${y}`} className="guest-garden__flower" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true" />
        ))}
        {visible.map((entry, index) => (
          <div
            className={`guest-garden__walker${active?.id === entry.id ? ' guest-garden__walker--speaking' : ''}`}
            key={entry.id}
            style={{ left: lanes[index][0], top: lanes[index][1], animationDelay: `-${index * 1.7}s` }}
          >
            {active?.id === entry.id && <p className="guest-garden__bubble">{entry.message}</p>}
            <button type="button" onClick={() => setOpenId(entry.id)} aria-label={`${entry.name}님의 축하 메시지`} aria-pressed={active?.id === entry.id}>
              <GuestAvatar avatar={entry.avatar ?? `man:${entry.id.charCodeAt(0) % 24}`} />
              <span>{entry.name}</span>
            </button>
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
