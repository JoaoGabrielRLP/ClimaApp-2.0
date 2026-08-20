// Texto padrão usado quando algum dado não está disponível ou a conversão falha.
const unavailable = 'Indisponível'

// Garante que o valor seja numérico e finito antes de formatar.
function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

// Centraliza a formatação de números com unidade e arredondamento consistente.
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

// Formata a temperatura atual em °C para exibição na interface.
export function formatTemperature(value: number | null | undefined): string {
  return formatNumber(value, '°C')
}

// Converte porcentagens para texto legível em português.
export function formatPercentage(value: number | null | undefined): string {
  return formatNumber(value, '%')
}

// Mostra a velocidade do vento com a unidade correta em km/h.
export function formatWindSpeed(value: number | null | undefined): string {
  return formatNumber(value, 'km/h')
}

// Converte graus em direção cardeal (N, NE, L, etc.) para leitura humana.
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

// Formata a data e hora no timezone retornado pela API, sem depender do relógio local do usuário.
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