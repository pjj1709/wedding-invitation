import { useEffect, useState } from 'react'

const kakaoKey = import.meta.env.VITE_KAKAO_JAVASCRIPT_KEY?.trim()

type Link = { webUrl: string; mobileWebUrl: string }
export type Kakao = {
  init: (key: string) => void
  isInitialized: () => boolean
  Share: {
    sendDefault: (options: {
      objectType: 'feed'
      content: {
        title: string
        description: string
        imageUrl: string
        imageWidth: number
        imageHeight: number
        link: Link
      }
      buttons: { title: string; link: Link }[]
    }) => void
  }
  Navi: { start: (options: { name: string; x: number; y: number; coordType: 'wgs84' }) => void }
}

const sdkWindow = globalThis as typeof globalThis & { Kakao?: Kakao }

export function useKakao() {
  const [kakao, setKakao] = useState<Kakao>()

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

  return kakao
}
