/**
 * Representa a localização de uma cidade obtida via geocodificação
 */
export type Location = {
  name: string
  latitude: number
  longitude: number
  timezone: string
  countryCode: string
}

/**
 * Representa os dados meteorológicos atuais de uma localização
 */
export type CurrentWeather = {
  temperature: number
  relativeHumidity: number
  apparentTemperature: number
  isDay: boolean
  windSpeed: number
  windDirection: number
  precipitationProbability: number
  weatherCode: number
}

/**
 * Representa o estado completo da busca no aplicativo
 */
export type WeatherState = {
  location: Location | null
  weather: CurrentWeather | null
  loading: boolean
  error: WeatherError | null
}

/**
 * Representa os diferentes tipos de erro que podem ocorrer durante a busca
 */
export type WeatherError = 
  | { type: 'not_found'; message: string }
  | { type: 'network_error'; message: string }
  | { type: 'invalid_data'; message: string }

export function isWeatherError(error: unknown): error is WeatherError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    (error.type === 'not_found' ||
      error.type === 'network_error' ||
      error.type === 'invalid_data') &&
    'message' in error &&
    typeof error.message === 'string'
  )
}
