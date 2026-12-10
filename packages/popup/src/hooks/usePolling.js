import {useCallback, useEffect, useRef} from 'react'
import {useLatest} from 'react-use'

export default function usePolling(key, interval, poll) {
  const latest = useLatest({key, poll})
  const refreshRef = useRef(null)

  useEffect(() => {
    if (key == null) return
    let timer
    let active = true
    let running = false
    let queued = false
    const isCurrent = () => active && latest.current.key === key

    async function refresh() {
      if (!isCurrent()) return
      if (running) {
        queued = true
        return
      }
      clearTimeout(timer)
      running = true
      do {
        queued = false
        try {
          await latest.current.poll(isCurrent)
        } catch {
          // A failed poll still follows the same retry and interval schedule.
        }
      } while (queued && isCurrent())
      running = false
      if (isCurrent()) timer = setTimeout(refresh, interval)
    }

    refreshRef.current = refresh
    void refresh()
    return () => {
      active = false
      clearTimeout(timer)
      refreshRef.current = null
    }
  }, [key, interval, latest])

  return useCallback(() => refreshRef.current?.(), [])
}
