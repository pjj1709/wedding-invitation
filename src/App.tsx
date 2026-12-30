import { useEffect, useRef, useState, type FormEvent } from 'react'
import './App.css'
import Directions from './Directions'
import { useKakao, type Kakao } from './useKakao'
import { GuestAvatar, GuestGarden, type GuestMessage } from './GuestGarden'
import galleryPhoto001 from './assets/wed-001.jpg'
import galleryPhoto002 from './assets/wed-002.jpg'
import galleryPhoto003 from './assets/wed-003.jpg'
import galleryPhoto004 from './assets/wed-004.jpg'
import galleryPhoto005 from './assets/wed-005.jpg'
import galleryPhoto006 from './assets/wed-006.jpg'
import galleryPhoto007 from './assets/wed-007.jpg'
import galleryPhoto008 from './assets/wed-008.jpg'
import galleryPhoto009 from './assets/wed-009.jpg'
import galleryPhoto010 from './assets/wed-010.jpg'
import galleryPhoto011 from './assets/wed-011.jpg'
import galleryPhoto012 from './assets/wed-012.jpg'
import galleryPhoto013 from './assets/wed-013.jpg'
import galleryPhoto014 from './assets/wed-014.jpg'
import galleryPhoto015 from './assets/wed-015.jpg'
import galleryPhoto016 from './assets/wed-016-white.png'
import galleryPhoto017 from './assets/wed-017.jpg'
import familyPhoto from './assets/wed-018.jpg'
import girlSilhouette from './assets/girl-sol.jpg'
import manSilhouette from './assets/men-sol.jpg'

const invitation = {
  groom: '박정진',
  bride: '윤수빈',
  date: '2027-04-10',
  dateLabel: '2027.04.10 토요일 오전 11:00',
  dateTime: '2027-04-10T11:00:00+09:00',
  venue: '평택 JnJ 아트컨벤션웨딩홀 2층 카넬리안노아',
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토']
const introDuration = 6400
const colorThemes = ['ivory', 'sage', 'blossom'] as const
type ColorTheme = typeof colorThemes[number]
const gallery = [
  galleryPhoto001, galleryPhoto002, galleryPhoto003, galleryPhoto004, galleryPhoto005,
  galleryPhoto006, galleryPhoto007, galleryPhoto008, galleryPhoto009, galleryPhoto010,
  galleryPhoto011, galleryPhoto012, galleryPhoto013, galleryPhoto014, galleryPhoto015,
  galleryPhoto016, galleryPhoto017,
].map((src, index) => ({ src, alt: `예비부부 웨딩 사진 ${String(index + 1).padStart(3, '0')}` }))
const accountGroups = [
  {
    side: '신랑측',
    holders: [
      { name: '박정진', account: '3333-06-2881218', bank: '카카오뱅크' },
      { name: '박복영', account: '166-011356-03-010', bank: 'IBK 기업' },
      { name: '홍미자', account: '171227-52-008048', bank: '농협' },
    ],
  },
  {
    side: '신부측',
    holders: [
      { name: '윤수빈', account: '3333-16-0291249', bank: '카카오뱅크' },
      { name: '윤재호', account: '245240-13-8321', bank: '국민은행' },
      { name: '이은경', account: '110-462-773459', bank: '신한' },
    ],
  },
]
const featuredPhotoIndices = [0, 12, 3]
const albumPhotoIndices = [6, 15, 10, 9, 5, 2, 8, 11, 14, 13, 7, 16]
const galleryPhotoIndices = [
  ...featuredPhotoIndices,
  ...albumPhotoIndices.filter(index => !featuredPhotoIndices.includes(index)),
]

const seoulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function daysUntil(date: string) {
  const parts = seoulDate.formatToParts(new Date())
  const today = ['year', 'month', 'day'].map(unit => parts.find(part => part.type === unit)?.value).join('-')
  return (Date.parse(date) - Date.parse(today)) / 86_400_000
}

function Countdown({ date }: { date: string }) {
  const [days, setDays] = useState(() => daysUntil(date))

  useEffect(() => {
    const update = () => setDays(daysUntil(date))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [date])

  return <p className="invitation__countdown">{days === 0 ? 'D-DAY' : `D${days > 0 ? '-' : '+'}${Math.abs(days)}`}</p>
}

const localGuestbook = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
const apiUrl = localGuestbook ? undefined : import.meta.env.VITE_GUESTBOOK_API_URL?.trim().replace(/\/+$/, '')
const sampleMessages: GuestMessage[] = [
  { id: 'sample-1', name: '하늘', message: '두 분의 새로운 시작을 축하해요!', avatar: 'woman:7' },
  { id: 'sample-2', name: '나무', message: '늘 웃음 가득한 날들이 이어지길!', avatar: 'man:14' },
]

function Guestbook() {
  const localPasswords = useRef(new Map<string, string>())
  const [messages, setMessages] = useState<GuestMessage[]>(localGuestbook ? sampleMessages : [])
  const [avatar, setAvatar] = useState<string>()
  const [loading, setLoading] = useState(Boolean(apiUrl))
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [pending, setPending] = useState(false)
  const [deleteId, setDeleteId] = useState<string>()

  function drawAvatar(style: 'woman' | 'man') {
    const draw = Math.random()
    setAvatar(current => {
      const previous = current?.startsWith(`${style}:`) ? Number(current.split(':')[1]) : undefined
      const variant = previous === undefined
        ? Math.floor(draw * 24)
        : (previous + 1 + Math.floor(draw * 23)) % 24
      return `${style}:${variant}`
    })
  }

  useEffect(() => {
    if (!apiUrl) return
    const controller = new AbortController()

    async function loadMessages() {
      try {
        const response = await fetch(`${apiUrl}/messages`, { signal: controller.signal })
        if (!response.ok) throw new Error('Guestbook unavailable')
        const list = await response.json() as GuestMessage[]
        if (!controller.signal.aborted) setMessages(list)
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadMessages()
    return () => controller.abort()
  }, [loadAttempt])

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if ((!apiUrl && !localGuestbook) || pending) return
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const message = String(data.get('message')).trim()
    const password = String(data.get('password') ?? '')
    if (!name || !message) {
      setFeedback('이름과 메시지를 입력해 주세요.')
      return
    }
    if (!avatar) {
      setFeedback('여자 또는 남자를 선택해 캐릭터를 만들어 주세요.')
      return
    }

    function addMessage(entry: GuestMessage) {
      setMessages(current => [entry, ...current].slice(0, 100))
      form.reset()
      setAvatar(undefined)
      setFeedback('축하 메시지를 남겼어요. 정원에서 내 캐릭터를 확인해 보세요.')
    }

    if (!apiUrl) {
      const id = crypto.randomUUID()
      localPasswords.current.set(id, password)
      addMessage({ id, name, message, avatar })
      return
    }

    setPending(true)
    try {
      const response = await fetch(`${apiUrl}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message, avatar, password, website: data.get('website') }),
      })
      if (response.status === 429) {
        setFeedback('요청이 많습니다. 잠시 후 다시 시도해 주세요.')
        return
      }
      if (!response.ok) throw new Error('Could not save message')
      addMessage(await response.json() as GuestMessage)
    } catch {
      setFeedback('메시지를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  async function deleteMessage(event: FormEvent<HTMLFormElement>, entry: GuestMessage) {
    event.preventDefault()
    if (pending) return
    const password = String(new FormData(event.currentTarget).get('deletePassword'))
    if (!apiUrl) {
      if (localPasswords.current.get(entry.id) !== password) {
        setFeedback('비밀번호를 확인해 주세요.')
        return
      }
      localPasswords.current.delete(entry.id)
      setMessages(current => current.filter(message => message.id !== entry.id))
      setDeleteId(undefined)
      setFeedback('축하 메시지를 삭제했습니다.')
      return
    }
    setPending(true)
    try {
      const response = await fetch(`${apiUrl}/messages/${encodeURIComponent(entry.id)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.status === 403) {
        setFeedback('비밀번호를 확인해 주세요.')
        return
      }
      if (response.status === 429) {
        setFeedback('요청이 많습니다. 잠시 후 다시 시도해 주세요.')
        return
      }
      if (!response.ok) throw new Error('Could not delete message')
      setMessages(current => current.filter(message => message.id !== entry.id))
      setDeleteId(undefined)
      setFeedback('축하 메시지를 삭제했습니다.')
    } catch {
      setFeedback('메시지를 삭제하지 못했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="invitation__section" aria-labelledby="guestbook-title">
      <h2 id="guestbook-title">축하 메시지</h2>
      <p className="guestbook__note">{localGuestbook ? '로컬 체험용입니다. 새로고침하면 작성한 메시지가 초기화됩니다.' : apiUrl ? '작성자 이름, 메시지, 캐릭터가 청첩장 방문자에게 공개됩니다.' : '공유 방명록 연결을 준비 중입니다.'}</p>
      <GuestGarden key={messages[0]?.id} messages={messages} />
      {loading && <p role="status" className="guestbook__note">축하 메시지를 불러오는 중입니다.</p>}
      {loadError && <button type="button" className="invitation__button" onClick={() => {
        setLoadError(false)
        setLoading(true)
        setLoadAttempt(attempt => attempt + 1)
      }}>메시지 다시 불러오기</button>}
      <form className="guestbook__form" onSubmit={submitMessage}>
        <div hidden><input name="website" tabIndex={-1} autoComplete="off" aria-label="웹사이트" /></div>
        <label>이름<input name="name" required maxLength={40} autoComplete="name" /></label>
        <label>삭제용 비밀번호 (5자 이상)<input name="password" type="password" required minLength={5} maxLength={80} autoComplete="new-password" /></label>
        <label>메시지<textarea name="message" required maxLength={500} rows={4} /></label>
        <fieldset className="guestbook__avatar-picker" disabled={pending}>
          <legend>캐릭터 선택</legend>
          <div className="guestbook__avatar-options">
            {([['woman', '여자'], ['man', '남자']] as const).map(([style, label]) => (
              <button key={style} type="button" aria-pressed={avatar?.startsWith(style + ':') ?? false}
                onClick={() => drawAvatar(style)}>{label}</button>
            ))}
          </div>
          {avatar ? (
            <div className="guestbook__avatar-preview">
              <span key={avatar} role="img" aria-label="생성된 캐릭터"><GuestAvatar avatar={avatar} /></span>
              <button type="button" className="guestbook__avatar-reroll"
                onClick={() => drawAvatar(avatar.startsWith('woman:') ? 'woman' : 'man')}>
                <span aria-hidden="true">↻ </span>다시 뽑기
              </button>
            </div>
          ) : <p className="guestbook__note">여자 또는 남자를 고르면 캐릭터가 무작위로 정해져요.</p>}
        </fieldset>
        <button className="invitation__button" disabled={(!apiUrl && !localGuestbook) || loading || loadError || pending}>축하 메시지 남기기</button>
      </form>
      <p role="status" className="guestbook__note">{feedback}</p>
      <ul className="guestbook__messages">
        {messages.map(entry => (
          <li key={entry.id}>
            <strong>{entry.name}</strong>
            <p>{entry.message}</p>
            {deleteId === entry.id ? (
              <form className="guestbook__form" onSubmit={event => deleteMessage(event, entry)}>
                <label>삭제용 비밀번호<input name="deletePassword" type="password" required maxLength={80} /></label>
                <button className="invitation__button" disabled={pending}>메시지 삭제</button>
                <button type="button" className="invitation__button" onClick={() => setDeleteId(undefined)}>취소</button>
              </form>
            ) : (!localGuestbook || !entry.id.startsWith('sample-')) && (
              <button type="button" className="guestbook__delete" onClick={() => { setDeleteId(entry.id); setFeedback('') }}>삭제</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function WeddingCalendar({ date }: { date: string }) {
  const [year, month, weddingDay] = date.split('-').map(Number)
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const weekCount = Math.ceil((firstWeekday + daysInMonth) / weekdays.length)

  return (
    <table className="wedding-calendar">
      <caption>{year}년 {month}월</caption>
      <thead>
        <tr>{weekdays.map(day => <th key={day} scope="col">{day}</th>)}</tr>
      </thead>
      <tbody>
        {Array.from({ length: weekCount }, (_, week) => (
          <tr key={week}>
            {weekdays.map((weekday, column) => {
              const day = week * weekdays.length + column - firstWeekday + 1
              if (day < 1 || day > daysInMonth) return <td key={weekday} />

              return (
                <td key={weekday}>
                  {day === weddingDay ? (
                    <time className="wedding-calendar__selected" dateTime={date} aria-label={`${day}일, 결혼식`}>
                      <span>{day}</span>
                    </time>
                  ) : day}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ProtectedPhoto({ src, alt, className, loading }: {
  src: string; alt: string; className?: string; loading?: 'lazy'
}) {
  return (
    <span className="protected-photo">
      <img src={src} alt={alt} className={className} loading={loading} draggable={false} />
    </span>
  )
}

function WeddingMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState(false)

  async function toggleMusic() {
    const player = audio.current
    if (!player) return
    if (!player.paused) {
      player.pause()
      return
    }
    setError(false)
    try {
      await player.play()
    } catch {
      setError(true)
    }
  }

  return (
    <div className="invitation__music">
      <audio ref={audio} src={`${import.meta.env.BASE_URL}CloudyWaltz.mp3`} autoPlay loop preload="auto"
        onPlaying={() => setActive(true)} onPause={() => setActive(false)} />
      <button type="button" className="invitation__music-toggle" aria-pressed={active} onClick={() => void toggleMusic()}>
        <span aria-hidden="true">♫</span> 음악 {active ? '끄기' : '켜기'}
      </button>
      {error && <p className="invitation__music-error" role="status">음악을 재생하지 못했어요.</p>}
    </div>
  )
}

const invitationUrl = new URL(import.meta.env.BASE_URL, 'https://pjj1709.github.io').href

function InvitationShare({ kakao }: { kakao?: Kakao }) {
  const [feedback, setFeedback] = useState('')

  function share() {
    if (!kakao?.Share) {
      setFeedback('카카오톡 공유를 사용할 수 없어요. 아래에서 링크를 복사해 주세요.')
      return
    }
    const link = { webUrl: invitationUrl, mobileWebUrl: invitationUrl }
    try {
      setFeedback('')
      kakao.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: `${invitation.groom}♥${invitation.bride} 결혼합니다.`,
          description: `2027.04.10 AM11:00\n${invitation.venue}`,
          imageUrl: new URL('wedding-cover.jpg', invitationUrl).href,
          imageWidth: 800,
          imageHeight: 800,
          link,
        },
        buttons: [{ title: '청첩장 확인', link }],
      })
    } catch {
      setFeedback('공유창을 열지 못했어요. 링크를 복사해 주세요.')
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(invitationUrl)
      setFeedback('청첩장 링크를 복사했어요.')
    } catch {
      setFeedback(`링크를 길게 눌러 복사해 주세요. ${invitationUrl}`)
    }
  }

  return (
    <section className="invitation__section invitation-share" aria-label="청첩장 공유">
      <button type="button" className="invitation-share__kakao" onClick={share}>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 2C5.9 2 1 5.8 1 10.5c0 3 2 5.6 5.2 7.1L5 22l5.1-3.1 1.9.1c6.1 0 11-3.8 11-8.5S18.1 2 12 2Z" />
        </svg>
        카카오톡으로 공유하기
      </button>
      <p role="status">{feedback}</p>
      <button type="button" onClick={copyLink}>청첩장 링크 복사</button>
    </section>
  )
}

function App() {
  const kakao = useKakao()
  const [colorTheme] = useState<ColorTheme>(
    () => colorThemes[Math.floor(Math.random() * colorThemes.length)],
  )
  const [introVisible, setIntroVisible] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [copyFeedback, setCopyFeedback] = useState('')
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null)
  const galleryPosition = activePhotoIndex === null ? -1 : galleryPhotoIndices.indexOf(activePhotoIndex)
  const gestureStart = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!introVisible) return
    const timer = window.setTimeout(() => setIntroVisible(false), introDuration)
    return () => window.clearTimeout(timer)
  }, [introVisible])

  useEffect(() => {
    const handlePopState = () => {
      const state = window.history.state
      if (
        typeof state === 'object' &&
        state !== null &&
        'weddingGalleryIndex' in state &&
        typeof state.weddingGalleryIndex === 'number' &&
        galleryPhotoIndices.includes(state.weddingGalleryIndex)
      ) {
        setActivePhotoIndex(state.weddingGalleryIndex)
      } else {
        setActivePhotoIndex(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (activePhotoIndex === null) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const state = window.history.state
      if (
        typeof state === 'object' &&
        state !== null &&
        'weddingGalleryIndex' in state &&
        state.weddingGalleryIndex === activePhotoIndex
      ) {
        window.history.back()
      } else {
        setActivePhotoIndex(null)
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activePhotoIndex])

  function openGalleryPhoto(index: number) {
    window.history.pushState({ weddingGalleryIndex: index }, '', `#gallery-${index + 1}`)
    setActivePhotoIndex(index)
  }

  function moveGalleryPhoto(step: -1 | 1) {
    if (galleryPosition < 0) return
    const next = galleryPhotoIndices[galleryPosition + step]
    if (next === undefined) return
    window.history.replaceState({ weddingGalleryIndex: next }, '', `#gallery-${next + 1}`)
    setActivePhotoIndex(next)
  }

  function closeGalleryPhoto() {
    if (activePhotoIndex === null) return
    const state = window.history.state
    if (
      typeof state === 'object' &&
      state !== null &&
      'weddingGalleryIndex' in state &&
      state.weddingGalleryIndex === activePhotoIndex
    ) {
      window.history.back()
    } else {
      setActivePhotoIndex(null)
    }
  }

  async function copyAccountNumber(account: string, name: string) {
    try {
      await navigator.clipboard.writeText(account)
      setCopyFeedback(`${name} 계좌번호를 복사했습니다.`)
    } catch {
      setCopyFeedback(`${name} 계좌번호 복사에 실패했습니다. 브라우저 권한을 확인해 주세요.`)
    }
  }

  useEffect(() => {
    const preventPhotoContextMenu = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('img, .protected-photo, .invitation__intro')) {
        event.preventDefault()
      }
    }
    const preventPhotoDrag = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault()
    }

    document.addEventListener('contextmenu', preventPhotoContextMenu)
    document.addEventListener('dragstart', preventPhotoDrag)

    return () => {
      document.removeEventListener('contextmenu', preventPhotoContextMenu)
      document.removeEventListener('dragstart', preventPhotoDrag)
    }
  }, [])

  useEffect(() => {
    const glass = document.querySelector<HTMLElement>('.invitation__glass')
    if (!glass) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const revealItems = Array.from(glass.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    )

    if (!reducedMotion.matches) {
      revealItems.forEach((element, index) => {
        element.classList.add('invitation__reveal')
        element.style.setProperty('--reveal-delay', `${Math.min(index * 55, 330)}ms`)
      })

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('invitation__reveal--visible')
            observer.unobserve(entry.target)
          }
        })
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })

      revealItems.forEach(element => observer.observe(element))

      return () => {
        observer.disconnect()
        revealItems.forEach(element => {
          element.classList.remove('invitation__reveal', 'invitation__reveal--visible')
          element.style.removeProperty('--reveal-delay')
        })
      }
    }
  }, [])

  return (
    <main className={`invitation invitation--theme-${colorTheme}`}>
      {introVisible && (
        <button
          type="button"
          className="invitation__intro"
          aria-label="인트로 건너뛰기"
          onClick={() => setIntroVisible(false)}
        >
          <span className="invitation__intro-kicker">THE BEGINNING OF FOREVER</span>
          <svg className="invitation__intro-heart" viewBox="0 0 400 350" aria-hidden="true">
            <defs>
              <clipPath id="intro-heart-left">
                <path d="M200 82 C151 -2 27 19 27 116 C27 194 112 256 200 322 Z" />
              </clipPath>
              <clipPath id="intro-heart-right">
                <path d="M200 82 C249 -2 373 19 373 116 C373 194 288 256 200 322 Z" />
              </clipPath>
              <linearGradient id="intro-heart-gold" x2="85%" y2="100%">
                <stop offset="0" stopColor="#9b7134" />
                <stop offset=".38" stopColor="#fae6b5" />
                <stop offset=".65" stopColor="#ba8743" />
                <stop offset="1" stopColor="#edd4a0" />
              </linearGradient>
            </defs>
            <g className="invitation__intro-half invitation__intro-half--left">
              <image href={girlSilhouette} x="27" y="17" width="174" height="305"
                preserveAspectRatio="xMidYMid slice" clipPath="url(#intro-heart-left)" />
            </g>
            <g className="invitation__intro-half invitation__intro-half--right">
              <image href={manSilhouette} x="199" y="17" width="174" height="305"
                preserveAspectRatio="xMidYMid slice" clipPath="url(#intro-heart-right)" />
            </g>
            <path
              className="invitation__intro-outline"
              d="M200 322 C112 256 27 194 27 116 C27 19 151 -2 200 82 C249 -2 373 19 373 116 C373 194 288 256 200 322 Z"
              pathLength="1"
              fill="none"
              stroke="url(#intro-heart-gold)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="invitation__intro-names">
            {invitation.groom} <span aria-hidden="true">♥</span> {invitation.bride}
          </span>
          <span className="invitation__intro-skip">청첩장 보기</span>
        </button>
      )}
      {!introVisible && <WeddingMusic />}
      <div className="invitation__glass">
        <time className="invitation__ornament" dateTime={invitation.date}>
          <span>27&nbsp; | &nbsp;04&nbsp; | &nbsp;10</span>
          <small>SATURDAY</small>
        </time>
        <ProtectedPhoto className="invitation__photo invitation__photo--hero" src={`${import.meta.env.BASE_URL}wedding-cover.jpg`} alt="예비부부의 웨딩 사진" />
        <h1 className="invitation__names">
          <span className="invitation__name"><small lang="en">GROOM</small>{invitation.groom}</span>
          <span className="invitation__heart" aria-hidden="true">♥</span>
          <span className="invitation__name"><small lang="en">BRIDE</small>{invitation.bride}</span>
        </h1>
        <p className="invitation__message">
          저희 두 사람의 결혼식에 초대합니다.
        </p>
        <div className="invitation__details">
          <time dateTime={invitation.dateTime}>{invitation.dateLabel}</time>
          <p>{invitation.venue}</p>
        </div>
        <WeddingCalendar date={invitation.date} />
        <Countdown date={invitation.date} />
        <section className="invitation__section" aria-labelledby="gallery-title">
          <div className="invitation__photo-strip">
            {featuredPhotoIndices.map(index => (
              <button
                key={gallery[index].src}
                type="button"
                aria-label={`크게 보기: ${gallery[index].alt}`}
                onClick={() => openGalleryPhoto(index)}
              >
                <ProtectedPhoto {...gallery[index]} loading="lazy" />
              </button>
            ))}
          </div>
          <h2 id="gallery-title" lang="en">GALLERY</h2>
          <details className="invitation__album">
            <summary className="invitation__button">갤러리 더보기</summary>
            <div className="invitation__album-grid">
              {albumPhotoIndices.map(index => (
                <button
                  key={gallery[index].src}
                  type="button"
                  aria-label={`크게 보기: ${gallery[index].alt}`}
                  onClick={() => openGalleryPhoto(index)}
                >
                  <ProtectedPhoto {...gallery[index]} loading="lazy" />
                </button>
              ))}
            </div>
          </details>
        </section>
        <section className="invitation__section" aria-labelledby="invitation-title">
          <h2 id="invitation-title" lang="en">WEDDING INVITATION</h2>
          <p className="invitation__letter">
            <span>오랜 시간 서로의 곁을 지켜온 두 사람이</span>
            <span>이제 같은 곳을 바라보며 평생을 약속합니다.</span>
            <span>저희의 새로운 시작을 함께 축복해 주세요.</span>
          </p>
          <div className="invitation__families">
            <p>
              <span>박복영 · 홍미자의</span>{' '}<span>아들</span>{' '}
              <span>정진</span>
            </p>
            <p>
              <span>윤재호 · 이은경의</span>{' '}<span> 딸</span>{' '}
              <span>수빈</span>
            </p>
          </div>
          <ProtectedPhoto className="invitation__photo" src={familyPhoto} alt="예비부부 웨딩 사진 018" loading="lazy" />
          <div className="invitation__details invitation__details--bottom">
            <time dateTime={invitation.dateTime}>{invitation.dateLabel}</time>
            <p>{invitation.venue}</p>
            <p className="guestbook__note">신부대기실은 3층에 위치하고 있습니다.</p>
          </div>
        </section>
        <Directions kakao={kakao} />
        <section className="invitation__section" aria-labelledby="gift-title">
          <h2 id="gift-title">마음 전할 곳</h2>
          <div className="invitation__accounts">
            {accountGroups.map(({ side, holders }) => (
              <details key={side}>
                <summary className="invitation__button">{side} 계좌번호 확인하기</summary>
                {holders.map(({ name, account, bank }) => (
                  <div className="invitation__account-row" key={name}>
                    <p>{name} 계좌 : {account} ({bank})</p>
                    <button
                      type="button"
                      className="invitation__account-copy"
                      onClick={() => void copyAccountNumber(account, name)}
                    >
                      복사
                    </button>
                  </div>
                ))}
              </details>
            ))}
          </div>
          <p className="guestbook__note" role="status">{copyFeedback}</p>
        </section>
        <Guestbook />
        <InvitationShare kakao={kakao} />
      </div>
      {activePhotoIndex !== null && (
        <div className="gallery-lightbox">
          <button
            type="button"
            className="gallery-lightbox__backdrop"
            aria-label="사진 보기 닫기"
            onClick={closeGalleryPhoto}
          />
          <section className="gallery-lightbox__dialog" role="dialog" aria-modal="true" aria-label="갤러리 사진"
            onKeyDown={event => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                moveGalleryPhoto(event.key === 'ArrowLeft' ? -1 : 1)
              }
            }}
          >
            <button type="button" className="gallery-lightbox__close" onClick={closeGalleryPhoto} autoFocus>
              닫기
            </button>
            <div className="gallery-lightbox__slide"
              onTouchStart={event => {
                const touch = event.touches[0]
                gestureStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
              }}
              onTouchCancel={() => { gestureStart.current = null }}
              onTouchEnd={event => {
                const start = gestureStart.current
                gestureStart.current = null
                if (!start || event.touches.length) return
                const touch = event.changedTouches[0]
                const distance = touch.clientX - start.x
                if (Math.abs(distance) >= 45 && Math.abs(distance) > Math.abs(touch.clientY - start.y) * 1.4) {
                  moveGalleryPhoto(distance > 0 ? -1 : 1)
                }
              }}
            >
              <ProtectedPhoto {...gallery[activePhotoIndex]} />
            </div>
            <div className="gallery-lightbox__controls" aria-label="사진 이동">
              <button type="button" disabled={galleryPosition === 0} onClick={() => moveGalleryPhoto(-1)}>이전</button>
              <span role="status">{galleryPosition + 1} / {galleryPhotoIndices.length}</span>
              <button type="button" disabled={galleryPosition === galleryPhotoIndices.length - 1} onClick={() => moveGalleryPhoto(1)}>다음</button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
