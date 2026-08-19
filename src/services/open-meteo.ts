import type { Location, WeatherError } from '../types/weather'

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
    if (error && typeof error === 'object' && 'type' in error) {
      throw error as WeatherError
    }

    // Tratar erros de rede e outros erros inesperados
    const networkError: WeatherError = {
      type: 'network_error',
      message: 'Erro ao consultar dados. Verifique sua conexão.'
    }
    throw networkError
  }
}
