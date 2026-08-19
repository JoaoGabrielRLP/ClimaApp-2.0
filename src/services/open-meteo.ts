import {
  isWeatherError,
  type CurrentWeather,
  type Location,
  type WeatherError
} from '../types/weather'

/**
 * Resposta da API de geocodificação da Open-Meteo
 */
interface GeocodingResponse {
  results?: Array<{
    name: string
    latitude: number
    longitude: number
    timezone: string
    country_code: string
  }>
}

interface ForecastResponse {
  current?: {
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    wind_speed_10m: number
    wind_direction_10m: number
    precipitation_probability: number
    weather_code: number
  }
}

const currentWeatherFields = [
  'precipitation_probability',
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'wind_direction_10m',
  'wind_speed_10m',
  'weather_code'
].join(',')

/**
 * Consulta a localização de uma cidade usando a API de geocodificação da Open-Meteo
 * @param cityName - Nome da cidade a consultar
 * @returns Promessa que resolve com os dados de localização ou rejeita com um erro
 */
export async function getLocationByName(
  cityName: string
): Promise<Location> {
  // Validar entrada
  if (!cityName || typeof cityName !== 'string') {
    const error: WeatherError = {
      type: 'invalid_data',
      message: 'Nome da cidade inválido'
    }
    throw error
  }

  try {
    // Codificar o nome da cidade para uso seguro na URL
    const encodedName = encodeURIComponent(cityName)

    // Montar a URL com os parâmetros necessários
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.searchParams.set('name', encodedName)
    url.searchParams.set('count', '1')
    url.searchParams.set('language', 'pt')
    url.searchParams.set('format', 'json')

    // Fazer a requisição
    const response = await fetch(url.toString())

    // Verificar status HTTP
    if (!response.ok) {
      const error: WeatherError = {
        type: 'network_error',
        message: 'Falha ao consultar dados de localização'
      }
      throw error
    }

    // Parsear a resposta JSON
    const data: GeocodingResponse = await response.json()

    // Validar se a resposta contém resultados
    if (!data.results || data.results.length === 0) {
      const error: WeatherError = {
        type: 'not_found',
        message: 'Cidade não encontrada'
      }
      throw error
    }

    // Extrair o primeiro resultado (count=1)
    const result = data.results[0]

    // Retornar apenas os campos necessários
    return {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      timezone: result.timezone,
      countryCode: result.country_code
    }
  } catch (error) {
    // Se for um erro já tratado, relançar
    if (isWeatherError(error)) {
      throw error
    }

    if (error instanceof SyntaxError) {
      const invalidDataError: WeatherError = {
        type: 'invalid_data',
        message: 'Resposta de localizacao invalida'
      }
      throw invalidDataError
    }

    // Tratar erros de rede e outros erros inesperados
    const networkError: WeatherError = {
      type: 'network_error',
      message: 'Erro ao consultar dados. Verifique sua conexão.'
    }
    throw networkError
  }
}

/**
 * Consulta as condicoes meteorologicas atuais de uma localizacao.
 */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string
): Promise<CurrentWeather> {
  if (
    typeof latitude !== 'number' || !Number.isFinite(latitude) ||
    typeof longitude !== 'number' || !Number.isFinite(longitude) ||
    typeof timezone !== 'string' || timezone.trim() === ''
  ) {
    const error: WeatherError = {
      type: 'invalid_data',
      message: 'Dados de localizacao invalidos'
    }
    throw error
  }

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      hourly: 'temperature_2m',
      current: currentWeatherFields,
      timezone: timezone.trim()
    }).toString()

    const response = await fetch(url.toString())

    if (!response.ok) {
      const error: WeatherError = {
        type: 'network_error',
        message: 'Falha ao consultar dados meteorologicos'
      }
      throw error
    }

    const data: ForecastResponse = await response.json()
    const current = data.current

    if (!current) {
      const error: WeatherError = {
        type: 'invalid_data',
        message: 'Resposta meteorologica invalida'
      }
      throw error
    }

    return {
      temperature: current.temperature_2m,
      relativeHumidity: current.relative_humidity_2m,
      apparentTemperature: current.apparent_temperature,
      isDay: current.is_day === 1,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      precipitationProbability: current.precipitation_probability,
      weatherCode: current.weather_code
    }
  } catch (error) {
    if (isWeatherError(error)) {
      throw error
    }

    if (error instanceof SyntaxError) {
      const invalidDataError: WeatherError = {
        type: 'invalid_data',
        message: 'Resposta meteorologica invalida'
      }
      throw invalidDataError
    }

    const networkError: WeatherError = {
      type: 'network_error',
      message: 'Erro ao consultar dados. Verifique sua conexao.'
    }
    throw networkError
  }
}
