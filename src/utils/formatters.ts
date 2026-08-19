const unavailable = 'Indisponível'

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function formatNumber(
  value: number | null | undefined,
  unit: string,
  maximumFractionDigits = 0
): string {
  if (!isFiniteNumber(value)) {
    return unavailable
  }

  const formattedValue = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits
  }).format(value)

  return `${formattedValue} ${unit}`
}

export function formatTemperature(value: number | null | undefined): string {
  return formatNumber(value, '°C')
}

export function formatPercentage(value: number | null | undefined): string {
  return formatNumber(value, '%')
}

export function formatWindSpeed(value: number | null | undefined): string {
  return formatNumber(value, 'km/h')
}

export function formatWindDirection(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) {
    return unavailable
  }

  const directions = [
    'N',
    'NE',
    'L',
    'SE',
    'S',
    'SO',
    'O',
    'NO'
  ]
  const normalizedDegrees = ((value % 360) + 360) % 360
  const direction = directions[Math.round(normalizedDegrees / 45) % directions.length]

  return `${Math.round(normalizedDegrees)}° (${direction})`
}

export function formatDateTime(date: Date, timezone: string): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime()) || !timezone.trim()) {
    return unavailable
  }

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: timezone
    }).format(date)
  } catch {
    return unavailable
  }
}