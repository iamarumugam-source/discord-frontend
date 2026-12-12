# discord-frontend

Next.js client for a live, read-only view of one Discord channel, built for the Railway take-home. It loads the newest history page on the server so messages appear on first paint. Then it keeps one TanStack Query cache up to date with older pages loaded on demand and with live messages from the backend's `/ws` WebSocket. The backend is [discord-backend-server](https://discord-backend.up.railway.app).

**Stack:** Next.js 16 (App Router), React 19, TanStack Query 5, next-themes, shadcn/ui components, Tailwind CSS 4, TypeScript. It's a single channel with no list virtualizer and no mutations.

**Live demo:** [https://discord-frontend.up.railway.app](https://discord-frontend.up.railway.app)

## Architecture and data flow
1. **Server prefetch.** `app/layout.tsx` calls `prefetchHistory()` (`lib/prefetch-history.ts`). That function creates a server `QueryClient`, runs `prefetchInfiniteQuery` for the first page using `getHistory(null)`, and returns the dehydrated state. `getHistory` (`lib/api/history.ts`) calls the backend `GET /messages` with `cache: "no-store"`, checks each entry with `isMessage()`, and unwraps `{ streamId, message }` into plain messages. `app/providers.tsx` passes the state to `HydrationBoundary`, so the browser starts with the first page already in the cache.
2. **Client history.** `hooks/use-messages.ts` runs `useInfiniteQuery` with the shared `historyOptions` from `lib/api/messages.ts`: query key `["messages"]`, `initialPageParam: null`, and `getNextPageParam` returning `page.nextCursor`. It also sets `staleTime: Infinity` (the socket keeps the cache current) and `retry: 1`. The client `queryFn` fetches same-origin `/api/messages?before=<cursor>`. It then flattens all pages and removes duplicate IDs with a `Set`, because history pages can overlap at the cursor. The "Load older messages" button calls `query.fetchNextPage({ cancelRefetch: false })`.
3. **History proxy.** `app/api/messages/route.ts` checks that `before`, if present, matches `^\d+-\d+$` (400 otherwise). It calls `getHistory` and returns 502 `"History unavailable"` if the backend call fails. The browser only talks to its own origin for history, so the backend doesn't need CORS.
4. **Live socket.** `components/chat/socket-provider.tsx` runs `useMessageSocket()` once and shares its status through context. The hook connects the browser directly to the backend `/ws`. `lib/api/backend.ts` builds that URL from `NEXT_PUBLIC_BACKEND_URL`, switching `https` to `wss` and `http` to `ws`. The navbar shows the status as Live, Connecting, Reconnecting, or Connection error (the last one appears when the WebSocket can't be created, for example because the backend URL is missing or invalid).
5. **Live messages into the cache.** Each frame is parsed and checked with `isMessage()`. It's then written with `setQueryData(["messages"], old => addMessage(old, message))`. `addMessage` returns the feed unchanged if the ID already exists in any page. Otherwise it picks the page whose `createdAt` range fits the message and inserts it there in newest-first order, which keeps each page's cursor boundaries intact. If there's no feed yet, it creates one with a single page.
6. **Reconnect and catch-up.** On every `onopen`, including the first connect, the hook resets the backoff and calls `invalidateQueries({ queryKey: ["messages"] }, { cancelRefetch: false })` to refill anything missed while offline. On close, it sets the status to reconnecting and retries after `delay * (0.8 + random * 0.4)`. The delay starts at 1 s and doubles after each attempt, up to 30 s, so the jitter spreads retries between 80% and 120% of the delay. On unmount, it clears the timer, unsubscribes, removes the handlers and closes the socket.
7. **Messages that arrive during a fetch.** If a live message arrives while the `["messages"]` query is fetching, the hook still adds it to the cache right away. It also stores it in a `pending` `Map` keyed by message ID. A query-cache subscription waits for the query to go idle. Then it replays the buffered messages through `addMessage` in one `setQueryData` call. This covers the case where a finished fetch writes back a snapshot taken before the live message arrived. Because `addMessage` skips IDs that are already present, replaying a message the fresh history already contains does nothing.
8. **Rendering.** `components/chat/message-list.tsx` passes the messages to `useGroupedMessages`, which groups consecutive messages from the same author (compared by author name). It renders `groups.map((group) => <MessageRow key={group.at(-1)!.id} messages={group} />)` as a plain scrollable list with no virtualizer. `MessageRow` shows the avatar (with the author's initial as a fallback) and the content as plain text with `whitespace-pre-wrap`. When the list is empty, it shows "Loading messages…", "History unavailable." with a Retry button, or "No messages in the loaded history." The scroll area has `role="region"` and `aria-label="Messages"`.
9. **Theme.** `components/theme-provider.tsx` wraps the app in next-themes with `attribute="class"`, `defaultTheme="system"` and `enableSystem`. The navbar button toggles light and dark mode, and so does pressing `d` when you're not typing in a field.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | yes | Base `http(s)` URL of the backend, used for both server-side history fetches and the browser WebSocket. If it's missing, requests throw `"NEXT_PUBLIC_BACKEND_URL is required"`. If it isn't http or https, they throw too |

`.env.example`:

```
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
```

## Run locally

Start the backend first (it listens on port 8080 by default).

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
npm run dev                  # next dev
npm run build                # next build
npm start                    # next start
npm run lint                 # eslint
npm run typecheck            # tsc --noEmit
npm run format               # prettier --write
```

## Deploying on Railway

- Set `NEXT_PUBLIC_BACKEND_URL` to the backend's public `https://` domain, `<your-backend-railway-url>`.
- `NEXT_PUBLIC_*` variables are inlined into the browser bundle at build time, so set this variable **before** the build runs. Changing it later means redeploying with a rebuild. The server-side `getHistory` also reads it at runtime.
- Use the backend's public domain, not a private `*.railway.internal` host, because the browser opens the WebSocket itself.
- Build with `npm run build` and start with `npm start`. `next start` listens on Railway's `PORT`.

## Known limitations / next steps

- **No list virtualization.** Every loaded message stays in the DOM, so a very long session with many "Load older" pages gets slower. Virtualizing the list would fix this.
- **No auth.** Anyone with the URL can view the feed. This depends on the backend adding auth and origin checks.
- **Single channel.** The channel is fixed by the backend's `DISCORD_CHANNEL_ID`, and there's no channel picker.
- **Edits and deletes don't show**, because the backend only streams new messages.
- **Plain-text content.** Discord markdown, mentions, embeds and attachments aren't rendered. Timestamps aren't shown in the rows either.
- **Grouping by author name.** Consecutive messages are grouped by `author` name, so two different users with the same display name would be grouped together. Grouping by author ID would avoid that.
- **No heartbeat on the socket.** A half-open connection can still show "Live" until the browser notices it closed. An application-level ping/pong would catch it sooner.
- **Missing backend URL shows up late.** If `NEXT_PUBLIC_BACKEND_URL` is unset, history fails and the socket shows "Connection error", but nothing names the missing variable in the UI.
