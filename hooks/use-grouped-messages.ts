import { useMemo } from "react"
import type { Message } from "@/lib/api/messages"

export function useGroupedMessages(messages: Message[]) {
  return useMemo(() => {
    const runs: Message[][] = []
    for (const message of messages) {
      const last = runs.at(-1)
      if (last && last[0].author === message.author) {
        last.push(message)
      } else {
        runs.push([message])
      }
    }
    return runs
  }, [messages])
}
