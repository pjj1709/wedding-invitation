import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function invitationPolicy(): Plugin {
  let guestbookOrigin = ''
  return {
    name: 'invitation-content-security-policy',
    apply: 'build',
    configResolved({ env }) {
      const value = env.VITE_GUESTBOOK_API_URL?.trim()
      if (!value) return
      const url = URL.parse(value)
      if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error('VITE_GUESTBOOK_API_URL must be an HTTPS URL without credentials, query or fragment.')
      }
      guestbookOrigin = url.origin
    },
    transformIndexHtml() {
      const maps = 'https://*.map.naver.com https://*.map.naver.net https://*.pstatic.net https://static.naver.net'
      const policy = [
        "default-src 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "script-src 'self' https://oapi.map.naver.com https://t1.kakaocdn.net/kakao_js_sdk/",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.pstatic.net",
        "font-src 'self' https://fonts.gstatic.com",
        `img-src 'self' data: blob: ${maps}`,
        `connect-src 'self' ${guestbookOrigin} ${maps} https://*.kakao.com`,
        "frame-src 'self' https://*.kakao.com https://*.map.naver.com",
        "form-action 'self' https://*.kakao.com",
      ].join('; ')
      return [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      }]
    },
  }
}

export default defineConfig({
  plugins: [react(), invitationPolicy()],
  base: '/wedding-invitation/',
})
