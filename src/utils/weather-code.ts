const weatherDescriptions: Record<number, string> = {
  0: 'Céu limpo',
  1: 'Predominantemente limpo',
  2: 'Parcialmente nublado',
  3: 'Nublado',
  45: 'Nevoeiro',
  48: 'Nevoeiro',
  51: 'Chuvisco',
  53: 'Chuvisco',
  55: 'Chuvisco',
  56: 'Chuvisco congelante',
  57: 'Chuvisco congelante',
  61: 'Chuva',
  63: 'Chuva',
  65: 'Chuva',
  66: 'Chuva congelante',
  67: 'Chuva congelante',
  71: 'Neve',
  73: 'Neve',
  75: 'Neve',
  77: 'Grãos de neve',
  80: 'Pancadas de chuva',
  81: 'Pancadas de chuva',
  82: 'Pancadas de chuva',
  85: 'Pancadas de neve',
  86: 'Pancadas de neve',
  95: 'Tempestade',
  96: 'Tempestade com granizo',
  99: 'Tempestade com granizo'
}

export function getWeatherDescription(weatherCode: number): string {
  return weatherDescriptions[weatherCode] ?? 'Condição desconhecida'
}