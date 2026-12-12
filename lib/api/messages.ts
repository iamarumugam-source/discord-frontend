import type { InfiniteData } from "@tanstack/react-query"

export type Message = {
  id: string
  author: string
  content: string
  createdAt: string
  avatar?: string | null
  avatarUrl?: string | null
  channelId: string
}

export type MessagePage = { messages: Message[]; nextCursor: string | null }
export type Feed = InfiniteData<MessagePage, string | null>
export const messageKey = ["messages"] as const

export const historyOptions = {
  queryKey: messageKey,
  initialPageParam: null as string | null,
  getNextPageParam: (page: MessagePage) => page.nextCursor,
}

export function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false
  const m = value as Partial<Message>
  return (
    typeof m.id === "string" &&
    typeof m.author === "string" &&
    typeof m.content === "string" &&
    typeof m.channelId === "string" &&
    typeof m.createdAt === "string" &&
    Number.isFinite(Date.parse(m.createdAt)) &&
    (m.avatar == null || typeof m.avatar === "string") &&
    (m.avatarUrl == null || typeof m.avatarUrl === "string")
  )
}

export function addMessage(feed: Feed | undefined, message: Message): Feed {
  if (!feed)
    return {
      pages: [{ messages: [message], nextCursor: null }],
      pageParams: [null],
    }
  if (feed.pages.some((page) => page.messages.some((m) => m.id === message.id)))
    return feed

  const pages = feed.pages.slice()
  // Keep cursor boundaries intact even when an event arrives out of order.
  let index = 0
  while (
    index + 1 < pages.length &&
    pages[index + 1].messages[0]?.createdAt > message.createdAt
  )
    index++
  const page = pages[index]
  const messages = page.messages.slice()
  const position = messages.findIndex((m) => m.createdAt <= message.createdAt)
  messages.splice(position < 0 ? messages.length : position, 0, message)
  pages[index] = { ...page, messages }
  return { ...feed, pages }
}
