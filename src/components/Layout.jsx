import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'

const PAGE_TITLES = {
  '/': 'Home',
  '/research': 'Research',
  '/resources': 'Resources',
  '/team': 'Team',
}

const SITE_NAME = 'AI Safety Initiative @ IU'
const SITE_URL = 'https://aisafetyiu.org'

function titleForPath(pathname) {
  const exact = PAGE_TITLES[pathname]
  if (exact) return `${exact} | ${SITE_NAME}`
  return SITE_NAME
}

function scrollToTop() {
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}

export default function Layout() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    scrollToTop()
    // Catch browser scroll restoration that runs after layout
    const frame = window.requestAnimationFrame(() => {
      scrollToTop()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  useEffect(() => {
    document.title = titleForPath(pathname)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', `${SITE_URL}${pathname === '/' ? '/' : pathname}`)

    let ogUrl = document.head.querySelector('meta[property="og:url"]')
    if (!ogUrl) {
      ogUrl = document.createElement('meta')
      ogUrl.setAttribute('property', 'og:url')
      document.head.appendChild(ogUrl)
    }
    ogUrl.setAttribute('content', `${SITE_URL}${pathname === '/' ? '/' : pathname}`)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
