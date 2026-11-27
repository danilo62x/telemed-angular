# Telemedicina / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de teleconsulta em Angular 19 + Tailwind: site público (agendar teleconsulta, especialidades, médicos online) e área do médico com dashboard, agenda, sala de teleconsulta (vídeo + chat + notas + prescrição), fila de espera, pacientes e receitas digitais. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Sala de teleconsulta (vídeo, chat, notas, prescrição)
- Fila de espera com tempo e chamar próximo
- Agenda e pacientes com histórico
- Receitas digitais + dashboard
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Médicos: Especialidades e online
- Teleconsulta: Vídeo, chat e prescrição
- Fila: Espera e chamar próximo
- Dashboard: Consultas e faturamento

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `medico@telemed.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, layout, telemed, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/telemed-react
- Vue 3: https://github.com/danilo62x/telemed-vue3
- Laravel 11: https://github.com/danilo62x/telemed-laravel
- HTML estático: https://github.com/danilo62x/telemed-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
