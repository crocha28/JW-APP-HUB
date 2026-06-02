# JW App — Plataforma da Congregação

Aplicação (PWA) moderna e acessível para publicadores, inspirada nas funcionalidades do *New World Publisher*: designações, agendas de reuniões, serviço de campo, deveres, eventos, quadro de informações, territórios, pedidos de literatura, ausências e mais.

> Construída com foco em **acessibilidade (WCAG)**, **experiência móvel** e boas práticas de engenharia para apps.

## Stack

- **React 18 + TypeScript** — base sólida e tipada
- **Vite 5** — arranque e build rápidos
- **React Router 6** — navegação por rotas
- **Tailwind CSS 3** — design system com *tokens* via CSS variables (tema claro/escuro)
- **vite-plugin-pwa (Workbox)** — instalável e *offline-ready*
- **Supabase** — autenticação e base de dados (opcional; com *fallback* para modo demonstração)

## Começar

```bash
npm install
npm run dev      # arranca em http://localhost:3001
```

Scripts úteis:

```bash
npm run build      # typecheck + build de produção (gera PWA/service worker)
npm run preview    # pré-visualiza o build
npm run typecheck  # verificação de tipos
npm run lint       # ESLint
```

### Modo demonstração vs. Supabase

Sem credenciais, a app corre em **modo demonstração** com dados de exemplo e login simulado
(qualquer email + palavra-passe com 4+ carateres).

Para ligar ao Supabase, copia `.env.example` para `.env` e preenche:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

A autenticação passa a usar o Supabase Auth automaticamente. A leitura de dados
(`src/lib/dataService.ts`) tenta a tabela correspondente e recorre aos dados de exemplo
em caso de falha — o que permite migrar feature a feature.

## Arquitetura

```
src/
  components/   # UI reutilizável (Icon, AppLayout, ui.tsx)
  context/      # AuthContext, ThemeContext (tema + acessibilidade)
  hooks/        # useAsync (carregamento de dados)
  lib/          # tipos, dados mock, dataService, supabase, formatação, labels
  pages/        # um ecrã por funcionalidade
  index.css     # design tokens + camadas base/components
```

### Princípios de design

- **Tokens de cor** em `:root` / `.dark` (RGB) mapeados para classes Tailwind — troca de tema sem reescrever componentes.
- **Estética**: inspirada na app *JW Library* — interface clara e arejada, cartões nítidos, paleta azul (primário `#2C5FB3`).
- **Tipografia**: *Public Sans* (desenhada para legibilidade/acessibilidade), usada em títulos e corpo para um aspeto limpo e consistente.
- **Mobile-first**: largura máxima de coluna, navegação inferior fixa e `safe-area-inset` para *notch*.

## Acessibilidade

- HTML semântico, `aria-*`, `role`s e *landmarks* (`<nav>`, `<main>`, `<header>`).
- *Skip link* "Saltar para o conteúdo".
- Foco visível consistente (`:focus-visible`).
- Alvos de toque ≥ 44px (WCAG 2.5.5).
- Definições de **texto maior** e **alto contraste**.
- `prefers-reduced-motion` respeitado (desativa animações).
- Contraste de cor adequado em ambos os temas.

## Recomendações para evoluir

1. **Schema Supabase**: criar tabelas com os nomes usados em `dataService` (`assignments`,
   `meetings`, `duties`, `events`, `board`, `territories`, `literature`, `reports`, …) e
   ativar *Row Level Security* por publicador/congregação.
2. **Notificações push**: integrar Web Push (VAPID) ou, numa versão nativa, FCM/APNs.
3. **Delegados**: o modelo de dados deve permitir um publicador agir em nome de outro.
4. **Testes**: adicionar Vitest + Testing Library e testes de acessibilidade (axe).
5. **App nativa**: se for necessário publicar nas lojas, encapsular com Capacitor
   (reaproveita este frontend) ou migrar para Expo/React Native.
```
