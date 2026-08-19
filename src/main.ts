import './style.css'

// Inicialização mínima da aplicação
document.addEventListener('DOMContentLoaded', () => {
  const app = document.querySelector<HTMLDivElement>('#app')
  if (app) {
    app.innerHTML = '<p>Clima</p>'
  }
})
