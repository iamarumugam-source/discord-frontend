import { useInfiniteQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import {
  historyOptions,
  type Message,
  type MessagePage,
} from "@/lib/api/messages"

export function useMessages() {
  const query = useInfiniteQuery({
    ...historyOptions,
    queryFn: async ({ pageParam, signal }): Promise<MessagePage> => {
      const search = pageParam
        ? "?" + new URLSearchParams({ before: pageParam })
        : ""
      const response = await fetch("/api/messages" + search, { signal })
      if (!response.ok) throw new Error("Could not load history")
      return response.json()
    },
    staleTime: Infinity,
    retry: 1,
  })

  const messages = useMemo(() => {
    // History pages can overlap at the cursor, independently of live inserts.
    const seen = new Set<string>()
    const messages: Message[] = []
    for (const page of query.data?.pages ?? []) {
      for (const message of page.messages) {
        if (seen.has(message.id)) continue
        seen.add(message.id)
        messages.push(message)
      }
    }
    return messages
  }, [query.data])

  return { query, messages }
}
