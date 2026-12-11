import { useEffect, useRef, useState } from 'react'
import mapPhoto from './assets/directions-map.jpg'

const mapPhotoAlt = '예식장 주변 주차장 및 접근 안내 지도'

const venue = {
  name: '평택 JnJ 아트컨벤션웨딩홀',
  address: '경기 평택시 비전5로 20-46',
  latitude: 37.00043994,
  longitude: 127.11535181,
}
const name = encodeURIComponent(venue.name)
const webMap = `https://map.naver.com/p/search/${encodeURIComponent(venue.address)}`
const appName = encodeURIComponent('https://pjj1709.github.io/wedding-invitation/')
const naverNavigation = `nmap://navigation?dlat=${venue.latitude}&dlng=${venue.longitude}&dname=${name}&appname=${appName}`
const tmapNavigation = `tmap://route?goalx=${venue.longitude}&goaly=${venue.latitude}&goalname=${name}&carType=1`
const kakaoDirections = `https://map.kakao.com/link/to/${name},${venue.latitude},${venue.longitude}`
const naverKey = import.meta.env.VITE_NAVER_MAP_KEY_ID?.trim()
const kakaoKey = import.meta.env.VITE_KAKAO_JAVASCRIPT_KEY?.trim()

type NaverMaps = {
  LatLng: new (lat: number, lng: number) => object
  Map: new (element: HTMLElement, options: { center: object; zoom: number }) => { destroy: () => void }
  Marker: new (options: { map: object; position: object; title: string }) => object
}
type Kakao = {
  init: (key: string) => void
  isInitialized: () => boolean
  Navi: { start: (options: { name: string; x: number; y: number; coordType: 'wgs84' }) => void }
}

const sdkWindow = globalThis as typeof globalThis & { naver?: { maps: NaverMaps }; Kakao?: Kakao }

export default function Directions() {
  const mapElement = useRef<HTMLDivElement>(null)
  const mapDialog = useRef<HTMLDialogElement>(null)
  const [mapReady, setMapReady] = useState(false)
  const [kakao, setKakao] = useState<Kakao>()
  const [navigationError, setNavigationError] = useState('')

  useEffect(() => {
    if (!naverKey) return
    const script = document.createElement('script')
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(naverKey)}`
    let map: InstanceType<NaverMaps['Map']> | undefined
    function showMap() {
      const maps = sdkWindow.naver?.maps
      if (!maps?.Map || !mapElement.current) return
      try {
        const center = new maps.LatLng(venue.latitude, venue.longitude)
        map = new maps.Map(mapElement.current, { center, zoom: 16 })
        new maps.Marker({ map, position: center, title: venue.name })
        setMapReady(true)
      } catch {
        setMapReady(false)
      }
    }

    script.addEventListener('load', showMap)
    document.head.append(script)
    return () => {
      script.removeEventListener('load', showMap)
      script.remove()
      map?.destroy()
    }
  }, [])

  useEffect(() => {
    if (!kakaoKey) return
    const key = kakaoKey
    const script = document.createElement('script')
    script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'
    script.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'
    script.crossOrigin = 'anonymous'
    function initialize() {
      const sdk = sdkWindow.Kakao
      if (!sdk) return
      try {
        if (!sdk.isInitialized()) sdk.init(key)
        setKakao(sdk)
      } catch {
        setKakao(undefined)
      }
    }
    script.addEventListener('load', initialize)
    document.head.append(script)
    return () => {
      script.removeEventListener('load', initialize)
      script.remove()
    }
  }, [])

  function openKakao() {
    if (!kakao) return
    try {
      setNavigationError('')
      kakao.Navi.start({ name: venue.name, x: venue.longitude, y: venue.latitude, coordType: 'wgs84' })
    } catch {
      setNavigationError('카카오내비를 열지 못했습니다.')
    }
  }

  return (
    <section className="invitation__section" aria-labelledby="directions-title">
      <h2 id="directions-title">오시는 길</h2>
      <address className="directions__address">
        {venue.address} (비전동 1101-1)<br />
        <a href="tel:0316535300">TEL. 031-653-5300</a>
      </address>
      {naverKey && <div className="directions__map" data-ready={mapReady} ref={mapElement} role="region" aria-label="예식장 네이버 지도" />}
      <a className="directions__web-map" href={webMap} target="_blank" rel="noreferrer">네이버지도 웹에서 위치 보기</a>
      <nav aria-label="내비게이션 앱">
        <p className="directions__label" lang="en">NAVIGATION</p>
        <div className="directions__buttons">
          {kakao ? (
            <button className="invitation__button" type="button" onClick={openKakao}>카카오내비</button>
          ) : (
            <a className="invitation__button" href={kakaoDirections}>카카오맵 길찾기</a>
          )}
          <a className="invitation__button" href={tmapNavigation}>티맵</a>
          <a className="invitation__button" href={naverNavigation}>네이버지도</a>
        </div>
      </nav>
      <section className="directions__parking" aria-labelledby="parking-title">
        <h3 id="parking-title">주차 안내</h3>
        <p>본관 주차장은 <strong>혼주 전용</strong>입니다.</p>
        <ul className="directions__parking-list">
          <li><strong>P1</strong> 골든타워</li>
          <li><strong>P2</strong> 시계탑</li>
          <li><strong>P3</strong> J타워</li>
          <li><strong>P4</strong> 제1공영주차장</li>
          <li><strong>P5</strong> 제2공영주차장</li>
          <li><strong>P6</strong> 평택세무서 인근</li>
        </ul>
        <button type="button" className="directions__map-trigger protected-photo"
          aria-haspopup="dialog" onClick={() => mapDialog.current?.showModal()}>
          <img className="directions__map-photo" src={mapPhoto} alt="" loading="lazy" draggable={false} />
          <span>주차 약도 크게 보기</span>
        </button>
      </section>
      <dialog className="directions__map-dialog" ref={mapDialog} aria-label="주차 안내 약도">
        <form method="dialog">
          <button type="submit" className="gallery-lightbox__close" autoFocus>닫기</button>
        </form>
        <div className="protected-photo">
          <img src={mapPhoto} alt={mapPhotoAlt} loading="lazy" draggable={false} />
        </div>
      </dialog>
      <div className="directions__transit">
        <section className="directions__transit-group" aria-labelledby="transit-pyeongtaek-title">
          <h3 id="transit-pyeongtaek-title">[1호선 평택역 1번출구]</h3>
          <p>⊙ 마을버스 101번 - CGV평택소사점 하차 (도보 7분)</p>
          <p>⊙ 버스 1361번, 1372번 - 지앤산부인과 하차 (도보 5분)</p>
        </section>
        <section className="directions__transit-group" aria-labelledby="transit-jije-title">
          <h3 id="transit-jije-title">[SRT지제역 1번 출구]</h3>
          <p>⊙ 버스 1000번, 1155번 - 배다리생태공원 서문 정류장 하차 (도보 2분)</p>
        </section>
        <section className="directions__transit-group" aria-labelledby="transit-shuttle-title">
          <h3 id="transit-shuttle-title">[셔틀버스 이용시]</h3>
          <p>⊙ 평택역 1번 출구(버스정류장 옆 노란색 셔틀버스)</p>
          <p>ㆍ평택역 ↔ JnJ아트컨벤션 (매시 정각, 30분 운행)</p>
          <p>※ 셔틀버스는 예식에 한해 운행합니다.</p>
        </section>
      </div>
      {navigationError && kakao && (
        <p role="status" className="guestbook__note">
          {navigationError} <a href={kakaoDirections}>카카오맵 길찾기</a>
        </p>
      )}
    </section>
  )
}
