import { useEffect, useState } from 'react'

const menuDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

const fullDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

const format12HourTime = (date) =>
  date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

const getClockState = (date) => {
  const formattedTime = format12HourTime(date)
  const parts = formattedTime.split(' ')
  return {
    time: formattedTime,
    timeDigits: parts[0] ?? formattedTime,
    period: parts[1] ?? '',
    hoursMinutes: formattedTime,
    menuDate: menuDateFormatter.format(date),
    fullDate: fullDateFormatter.format(date),
    monthYear: monthYearFormatter.format(date),
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
  }
}

export function useClock() {
  const [clock, setClock] = useState(() => getClockState(new Date()))

  useEffect(() => {
    const update = () => {
      const next = getClockState(new Date())
      setClock((prev) =>
        prev.time === next.time &&
        prev.menuDate === next.menuDate &&
        prev.fullDate === next.fullDate
          ? prev
          : next,
      )
    }

    update()
    const intervalId = window.setInterval(update, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [])

  return clock
}
