# CoinPulse: Project Summary

A crypto dashboard built with **Next.js 16 (App Router), TypeScript, Tailwind, shadcn/ui**. Coin details, search and the converter use the **CoinGecko** API. Live candles and trades use **Binance** (REST for history, WebSocket for live updates), drawn with `lightweight-charts`.

## File structure

```
app/
  layout.tsx              root layout, renders <Header />
  page.tsx                home page
  coins/
    page.tsx              all coins
    [id]/page.tsx         coin page: static shell + <Suspense> + <CoinDetails />
components/
  ui/                     shadcn primitives (button, dialog, command, table...)
  Header.tsx              server component
  NavLink.tsx             client leaf (usePathname) wrapped in Suspense
  SearchCoin.tsx          client: Ctrl/⌘+K, debounce, SWR
  LiveDataWrapper.tsx     client: owns the period state, live trades
  CandleStickChart.tsx    client: lightweight-charts needs the browser
  DataTable.tsx, Converter.tsx
hooks/
  useBinanceWebSocket.ts  WebSocket lifecycle, reconnect, parsing
lib/
  CoinGecko.actions.ts    fetcher and CoinGecko calls
  search.actions.ts       'use server': searchCoins, getTopCoins
  binance.ts              fetchKlines (history)
  utils.ts                cn, formatCurrency, formatPercentage, timeAgo
public/
  logo.svg                static files, referenced as "/logo.svg"
type.ts                   shared TypeScript types
constants.ts              config (period → interval, chart options)
```

## What each folder is for

| Folder           | What goes in it               | Rule of thumb                                           |
| ---------------- | ----------------------------- | ------------------------------------------------------- |
| `app/`           | Pages, layouts, routes        | Thin. Render the shell, a skeleton, or components.      |
| `components/`    | UI pieces (JSX)               | Server by default. Add `'use client'` only when needed. |
| `components/ui/` | shadcn building blocks        | Generated. Only edit to customize the design.           |
| `hooks/`         | Custom hooks (`useSomething`) | Reusable **React logic** with state/effects, no JSX.    |
| `lib/`           | Plain functions, no React     | Formatters, fetchers, server actions, helpers.          |
| `public/`        | Static files                  | Images, icons, fonts.                                   |

## Pages: keep them thin

- Pages are **server components**.
- A page does **not** `await` request data (`params`, `searchParams`) at the top. Awaiting at the top means the page can't return anything until it finishes, so nothing can be prerendered and navigation blocks.
- Instead the page returns the static wrapper plus `<Suspense fallback={<Skeleton />}>`, and passes the `params` **promise** to an async child component that does the awaiting and the fetching.

```tsx
const page = ({ params }) => (
  <main id='coin-details-page'>
    <Suspense fallback={<CoinDetailsSkeleton />}>
      <CoinDetails params={params} />
    </Suspense>
  </main>
)
```

- The same rule applies to client hooks that read the URL (`usePathname`): push the hook into a tiny component and wrap it in `<Suspense>` with a sensible fallback. That's why `NavLink` exists.
- Place the Suspense boundary as low as possible, and make the fallback look like the real layout so nothing jumps when content arrives.

## Server vs client components

**Default to server components.** Add `'use client'` only when a component needs one of these:

1. React hooks: `useState`, `useEffect`, `useRef`, `useRouter`, `useSWR`, `useKey`...
2. Event handlers: `onClick`, `onChange`...
3. Browser-only things: `window`, `WebSocket`, the DOM (the chart library).

|                                 | Server component                   | Client component                                               |
| ------------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| Can be `async` and `await` data | Yes                                | No                                                             |
| Can use hooks / event handlers  | No                                 | Yes                                                            |
| API keys and secrets            | Safe                               | Never                                                          |
| In this project                 | `Header`, `CoinDetails`, the pages | `SearchCoin`, `LiveDataWrapper`, `CandleStickChart`, `NavLink` |

Why `SearchCoin` is a client component: it listens for Ctrl/⌘+K on `window`, holds state (`open`, `search`), and uses `useSWR` and `useRouter`. None of that can run on the server.

Practical rules:

- Keep client components **small and near the leaves** of the tree. Everything a client component imports ships to the browser.
- Props passed from a server component to a client component must be plain data (objects, arrays, strings, numbers). No functions.

## Two ways data reaches a component

1. **Server fetches, passes props down.** Used for data needed at page load. `CoinDetails` (async server component) fetches coin data, then passes it to `LiveDataWrapper` and `Converter`.
2. **Client fetches on demand.** Used when data depends on user actions or changes live. `SearchCoin` calls server actions through `useSWR` as the user types. The chart loads history when the period changes and receives live candles from the WebSocket.

Rule: **known at page load → fetch on the server and pass props. Depends on the user or updates live → fetch on the client.**

## When to create a custom hook

Create one when **both** are true:

1. The logic uses React hooks (state, effects, refs), **and**
2. it is either reused, or it is a self-contained concern that clutters a component (a connection lifecycle, a timer, a subscription).

Example: `useBinanceWebSocket` hides connecting, reconnecting, parsing and cleanup. The component just reads `{ trades, price, ohlcv }`.

Not a hook:

- Logic with no React hooks inside, such as `formatPrice` or `fetchKlines`. That's a plain function in `lib/`.
- A one-liner used once.

Hook rules: the name starts with `use`, call hooks only at the **top level** of a component or another hook (never inside a nested function, loop or condition), and return a cleanup function from any effect that opens something.

## What goes in `lib/`

Plain functions with **no React** in them:

- **Pure functions** (same input gives the same output, no side effects): `formatCurrency`, `formatPercentage`, `timeAgo`, `cn`.
- **Fetchers and API helpers** (not pure, since they do network I/O, but still plain functions): `fetcher`, `fetchKlines`, `getBinanceSymbol`.
- **Server actions** (`'use server'` files): only export what the browser is allowed to call (`searchCoins`, `getTopCoins`). Never put a generic `fetcher` in a `'use server'` file, or anyone could use it as a proxy to your API.

## Where does this code go?

1. Static file (image, icon)? → `public/`
2. Does it render JSX? → `components/` (`components/ui/` only for shadcn primitives)
3. Does it use React hooks but render no JSX? → `hooks/`
4. No React at all? → `lib/`
5. Shared TypeScript shape? → `type.ts`. Config values? → `constants.ts`
6. Does the component need state, effects, handlers or browser APIs? → add `'use client'`

## Main features and how they fit together

**Coin page:** `page` (shell + skeleton) → `CoinDetails` (server: fetches) → `LiveDataWrapper` (client: owns `period`, runs `useBinanceWebSocket`) → `CandleStickChart` + `DataTable`.

- `period` lives in `LiveDataWrapper` because both the chart (history) and the WebSocket (live stream) need it. Lifting state up to the closest common parent keeps them in sync.
- The Binance symbol is resolved through CoinGecko (`/coins/{id}/tickers`) by coin ID, never by guessing from the ticker, because tickers aren't unique.

**Search modal:** `SearchCoin` (shadcn `CommandDialog` + cmdk)

- Ctrl/⌘+K via `useKey` (with `preventDefault` so the browser's own shortcut doesn't fire).
- `useDebounce` copies the typed text to `debouncedQuery` after 300ms.
- `useSWR(debouncedQuery || null, searchCoins)`: the key is the debounced text, and `null` pauses the request when the box is empty.
- Top 10 coins are fetched when the modal opens: `useSWR(open ? ['top-coins'] : null, ...)`.

## Lessons learned

- `useDebounce(fn, ms, deps)` returns helper functions, not a debounced value. Store the delayed value in state yourself.
- Keep one real piece of state (`search`) and **derive** the rest (`query = search.trim()`) instead of syncing several copies.
- Use stable IDs as list keys (`trade.id`, `coin.id`), not the array index.
- Guard async work with a `cancelled` flag (or let SWR handle it) so a slow old response can't overwrite a newer one.
- Hooks can't be conditional. Render the component conditionally instead.
- Import `KeyboardEvent` from the browser's built-in types, not from `react`, when passing a handler to `useKey`.
- Every effect that opens something (socket, timer) needs a cleanup that closes it.
- Match import path casing exactly (`CoinGecko.actions`). Windows ignores case, Linux build servers don't.
