import { useEffect, useState } from 'react'

/** Live Edmonton wall-clock time. Empty until mounted, so prerendered HTML never shows a stale time. */
export function useEdmontonTime(seconds = false) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Edmonton',
      hour: '2-digit',
      minute: '2-digit',
      second: seconds ? '2-digit' : undefined,
      hour12: false,
    })
    const update = () => setTime(format.format(new Date()))
    update()
    const id = window.setInterval(update, seconds ? 1000 : 10_000)
    return () => window.clearInterval(id)
  }, [seconds])
  return time
}
