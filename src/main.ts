import './style.css'
import { getCurrentWeather, getLocationByName } from './services/open-meteo'
import { isWeatherError, type CurrentWeather, type Location } from './types/weather'
import {
  formatDateTime,
  formatPercentage,
  formatTemperature,
  formatWindDirection,
  formatWindSpeed
} from './utils/formatters'
import { getWeatherDescription } from './utils/weather-code'

// Renderiza uma mensagem de estado vazio ou orientação inicial para o usuário.
function renderEmptyState(content: HTMLElement, message: string): void {
  content.innerHTML = `<p class="empty-state">${message}</p>`
}

// Renderiza uma mensagem de erro amigável sem expor detalhes técnicos da API.
function renderSearchError(content: HTMLElement, message: string): void {
  content.innerHTML = `
    <div class="status-message status-error" role="alert">
      <p class="status-title">Não foi possível consultar o clima</p>
      <p>${message}</p>
    </div>
  `
}

type WeatherResult = {
  location: Location
  weather: CurrentWeather
}

// Executa o fluxo completo da busca: geolocalização da cidade + clima atual.
async function searchWeather(
  cityName: string,
  content: HTMLElement
): Promise<WeatherResult | null> {
  try {
    // Primeiro busca a cidade e valida se existe.
    const location = await getLocationByName(cityName)

    // Depois consulta o clima usando latitude, longitude e timezone da cidade encontrada.
    const weather = await getCurrentWeather(
      location.latitude,
      location.longitude,
      location.timezone
    )

    return { location, weather }
  } catch (error) {
    if (isWeatherError(error)) {
      // Diferencia erro de cidade não encontrada de falha de API/rede.
      const friendlyMessage =
        error.type === 'not_found'
          ? 'A cidade não foi encontrada. Verifique o nome e tente novamente.'
          : 'Não foi possível consultar o clima neste momento. Tente novamente em alguns instantes.'

      renderSearchError(content, friendlyMessage)
      return null
    }

    renderSearchError(content, 'Não foi possível consultar o clima neste momento. Tente novamente em alguns instantes.')
    return null
  }
}

// Monta o painel de sucesso com localização e dados meteorológicos atuais.
function renderWeatherSidebar(content: HTMLElement, result: WeatherResult): void {
  const { location, weather } = result
  const period = weather.isDay ? 'Dia' : 'Noite'
  const dateTime = formatDateTime(new Date(), location.timezone)

  content.innerHTML = `
    <section class="weather-panel" aria-label="Clima atual">
      <aside class="weather-sidebar">
        <p class="weather-period">${period}</p>
        <p class="temperature">${formatTemperature(weather.temperature)}</p>
        <h2>${location.name}</h2>
        <p>${location.countryCode}</p>
        <p class="weather-date">${dateTime}</p>
        <p class="weather-description">${getWeatherDescription(weather.weatherCode)}</p>
      </aside>
      <div class="weather-metrics">
        <article class="metric">
          <h3>Umidade</h3>
          <p>${formatPercentage(weather.relativeHumidity)}</p>
        </article>
        <article class="metric">
          <h3>Sensação térmica</h3>
          <p>${formatTemperature(weather.apparentTemperature)}</p>
        </article>
        <article class="metric">
          <h3>Probabilidade de chuva</h3>
          <p>${formatPercentage(weather.precipitationProbability)}</p>
        </article>
        <article class="metric">
          <h3>Velocidade do vento</h3>
          <p>${formatWindSpeed(weather.windSpeed)}</p>
        </article>
        <article class="metric">
          <h3>Direção do vento</h3>
          <p>${formatWindDirection(weather.windDirection)}</p>
        </article>
      </div>
    </section>
  `
}

// Atualiza o estado de carregamento e bloqueia novas submit durante a busca.
function setLoadingState(
  form: HTMLFormElement,
  input: HTMLInputElement,
  button: HTMLButtonElement,
  content: HTMLElement,
  loading: boolean
): void {
  form.setAttribute('aria-busy', String(loading))
  input.disabled = loading
  button.disabled = loading

  if (loading) {
    content.innerHTML = '<p class="loading-state" role="status" aria-live="polite">Buscando clima...</p>'
  }
}

// Inicializa a interface do app quando o DOM estiver pronto.
document.addEventListener('DOMContentLoaded', () => {
  const app = document.querySelector<HTMLDivElement>('#app')
  if (!app) {
    return
  }

  // Cria a estrutura inicial da interface e mantém o app acessível.
  app.innerHTML = `
    <main class="weather-app">
      <header class="search-header">
        <h1>Clima</h1>
        <form class="search-form" aria-label="Buscar clima">
          <label for="city-input">Digite uma cidade</label>
          <div class="search-controls">
            <input
              id="city-input"
              name="city"
              type="search"
              autocomplete="address-level2"
              placeholder="Digite uma cidade"
              aria-label="Nome da cidade"
            />
            <button type="submit" aria-label="Buscar clima da cidade">Buscar</button>
          </div>
        </form>
      </header>
      <section id="weather-content" aria-live="polite">
        <p class="empty-state">Pesquise por uma cidade para ver a previsão do tempo.</p>
      </section>
    </main>
  `

  const form = app.querySelector<HTMLFormElement>('.search-form')
  const input = app.querySelector<HTMLInputElement>('#city-input')
  const button = app.querySelector<HTMLButtonElement>('button[type="submit"]')
  const content = app.querySelector<HTMLElement>('#weather-content')

  // Trata o envio do formulário e segura o fluxo de validação + carregamento + resposta.
  form?.addEventListener('submit', (event) => {
    event.preventDefault()
    const cityName = input?.value.trim() ?? ''

    // Impede requisição quando o usuário envia uma cidade vazia.
    if (!cityName) {
      if (content) {
        renderEmptyState(content, 'Digite uma cidade antes de buscar.')
      }
      input?.focus()
      return
    }

    if (!content || !button || !input || !form) {
      return
    }

    setLoadingState(form, input, button, content, true)
    void searchWeather(cityName, content).then((result) => {
      if (result) {
        renderWeatherSidebar(content, result)
      }
    }).finally(() => {
      setLoadingState(form, input, button, content, false)
    })
  })
})
