import { backendUrl } from "./backend"
import { isMessage, type MessagePage } from "./messages"

export async function getHistory(
  before: string | null,
  signal?: AbortSignal
): Promise<MessagePage> {
  const url = backendUrl("messages")
  if (before) url.searchParams.set("before", before)
  const response = await fetch(url, { cache: "no-store", signal })
  if (!response.ok) throw new Error(`History returned HTTP ${response.status}`)
  const { messages, nextCursor } = await response.json()
  return {
    messages: messages.map(({ message }: { message: unknown }) => {
      if (!isMessage(message)) throw new Error("Invalid history entry")
      return message
    }),
    nextCursor: nextCursor ?? null,
  }
}
