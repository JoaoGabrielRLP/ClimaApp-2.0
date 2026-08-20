# Clima 🌤️

Uma aplicação web para consultar o clima atual de cidades, desenvolvida com TypeScript e Vite.

## 📋 Sobre

Este projeto é uma **atualização e refatoração** do [ClimaApp.io](https://joaogabrielrlp.github.io/ClimaApp.io/), trazendo melhorias na arquitetura, tipagem e ferramentas de desenvolvimento.

## ✨ Funcionalidades

- 🔍 Busca de clima por nome de cidade
- 🌍 Suporte multilíngue com interface em português
- 📍 Localização automática com latitude e longitude
- 🌡️ Exibição de temperatura, velocidade do vento e umidade
- ⏰ Formatação de data e hora
- 🎨 Interface responsiva e intuitiva

## 🛠️ Tecnologias

- **TypeScript** - Tipagem estática e segura
- **Vite** - Build tool rápido e moderno
- **Open-Meteo API** - Dados de clima gratuitos e sem autenticação
- **HTML5 & CSS3** - Estrutura e estilos

## 📦 Instalação

```bash
# Clone o repositório
git clone <seu-repositório>

# Instale as dependências
npm install
```

## 🚀 Scripts Disponíveis

```bash
# Inicia o servidor de desenvolvimento
npm run dev

# Constrói a aplicação para produção
npm run build

# Visualiza a versão de produção localmente
npm run preview
```

## 📂 Estrutura do Projeto

```
src/
├── main.ts              # Ponto de entrada principal
├── style.css            # Estilos globais
├── services/
│   └── open-meteo.ts    # Integração com API Open-Meteo
├── types/
│   └── weather.ts       # Tipos TypeScript para clima
└── utils/
    ├── formatters.ts    # Funções de formatação de dados
    └── weather-code.ts  # Mapeamento de códigos climáticos
```

## 🌐 API Utilizada

A aplicação utiliza a [Open-Meteo API](https://open-meteo.com/), uma API gratuita que fornece dados meteorológicos precisos sem necessidade de autenticação.

## 📝 Licença

Este projeto é uma atualização do projeto original [ClimaApp.io](https://joaogabrielrlp.github.io/ClimaApp.io/).

## 👨‍💻 Desenvolvimento

Desenvolvido como parte dos estudos em B7Web.
