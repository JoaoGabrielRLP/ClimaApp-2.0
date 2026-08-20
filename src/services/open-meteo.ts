import {
  isWeatherError,
  type CurrentWeather,
  type Location,
  type WeatherError
} from '../types/weather'

/**
 * Resposta da API de geocodificação da Open-Meteo
 */
// Estrutura mínima esperada da resposta da API de geocodificação da Open-Meteo.
interface GeocodingResponse {
  results?: Array<{
    name: string
    latitude: number
    longitude: number
    timezone: string
    country_code: string
  }>
}

// Estrutura mínima esperada da resposta da API de previsão para os dados atuais.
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

// Lista dos campos usados na interface para evitar consultar dados desnecessários.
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
// Busca a localização da cidade informada na API do Open-Meteo.
export async function getLocationByName(
  cityName: string
): Promise<Location> {
  // Valida a entrada antes de disparar a requisição.
  if (!cityName || typeof cityName !== 'string') {
    const error: WeatherError = {
      type: 'invalid_data',
      message: 'Nome da cidade inválido'
    }
    throw error
  }

  try {
    // Monta a URL de geocodificação com parâmetros seguros e em português.
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.searchParams.set('name', cityName)
    url.searchParams.set('count', '1')
    url.searchParams.set('language', 'pt')
    url.searchParams.set('format', 'json')

    const response = await fetch(url.toString())

    // Rejeita falhas HTTP como erro de rede/comunicação.
    if (!response.ok) {
      const error: WeatherError = {
        type: 'network_error',
        message: 'Falha ao consultar dados de localização'
      }
      throw error
    }

    const data: GeocodingResponse = await response.json()

    // A API pode retornar resposta sem resultados para cidades inexistentes.
    if (!data.results || data.results.length === 0) {
      const error: WeatherError = {
        type: 'not_found',
        message: 'Cidade não encontrada'
      }
      throw error
    }

    // Mantém somente os campos necessários para a aplicação.
    const result = data.results[0]

    return {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      timezone: result.timezone,
      countryCode: result.country_code
    }
  } catch (error) {
    // Repropaga erros já normalizados pela aplicação.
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

    // Captura falhas inesperadas de rede ou de parse do JSON.
    const networkError: WeatherError = {
      type: 'network_error',
      message: 'Erro ao consultar dados. Verifique sua conexão.'
    }
    throw networkError
  }
}

/**
 * Consulta as condições meteorológicas atuais do local informado.
 */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string
): Promise<CurrentWeather> {
  // Valida os parâmetros necessários antes de montar a requisição.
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
    // Monta a URL da API de previsão com os argumentos codificados em query string.
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      hourly: 'temperature_2m',
      current: currentWeatherFields,
      timezone: timezone.trim()
    }).toString()

    const response = await fetch(url.toString())

    // Se a API não respondeu com sucesso, tratamos como falha de comunicação.
    if (!response.ok) {
      const error: WeatherError = {
        type: 'network_error',
        message: 'Falha ao consultar dados meteorologicos'
      }
      throw error
    }

    const data: ForecastResponse = await response.json()
    const current = data.current

    // A resposta precisa ter a seção current para que a interface tenha dados válidos.
    if (!current) {
      const error: WeatherError = {
        type: 'invalid_data',
        message: 'Resposta meteorologica invalida'
      }
      throw error
    }

    // Mantém somente os dados que a interface usa para renderizar o painel.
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
