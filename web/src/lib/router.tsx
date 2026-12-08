import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'

type RouterContextValue = {
  path: string
  search: string
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterContextValue | null>(null)

function readLocation() {
  return {
    path: window.location.pathname,
    search: window.location.search,
  }
}

export function Router({ children }: { children: ReactNode }) {
  const [{ path, search }, setLoc] = useState(readLocation)

  useEffect(() => {
    const onChange = () => setLoc(readLocation())
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])

  useEffect(() => {
    const id = window.location.hash.replace(/^#/, '')
    if (!id) return
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [path, search])

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin)
    const next = `${url.pathname}${url.search}${url.hash}`
    if (
      url.pathname === window.location.pathname &&
      url.search === window.location.search &&
      url.hash === window.location.hash
    ) {
      if (url.hash) {
        document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }
    window.history.pushState({}, '', next)
    setLoc({ path: url.pathname, search: url.search })
    if (url.hash) {
      requestAnimationFrame(() => {
        document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [])

  const value = useMemo(() => ({ path, search, navigate }), [path, search, navigate])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used within Router')
  return ctx
}

type LinkProps = {
  to: string
  className?: string
  children: ReactNode
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

export function Link({ to, className, children, onClick }: LinkProps) {
  const { navigate } = useRouter()
  return (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        onClick?.(event)
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        const url = new URL(to, window.location.origin)
        if (url.origin !== window.location.origin) return
        event.preventDefault()
        navigate(`${url.pathname}${url.search}${url.hash}`)
      }}
    >
      {children}
    </a>
  )
}
