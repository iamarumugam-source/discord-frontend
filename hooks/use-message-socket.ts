import { backendUrl } from "@/lib/api/backend"
import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import {
  addMessage,
  isMessage,
  messageKey,
  type Feed,
  type Message,
} from "@/lib/api/messages"

export type SocketStatus = "connecting" | "open" | "reconnecting" | "error"

export function useMessageSocket() {
  const client = useQueryClient()
  const [status, setStatus] = useState<SocketStatus>("connecting")

  useEffect(() => {
    let socket: WebSocket | undefined
    let timer: ReturnType<typeof setTimeout>
    let delay = 1000
    const pending = new Map<string, Message>()
    const unsubscribe = client.getQueryCache().subscribe((event) => {
      if (
        !pending.size ||
        event.type !== "updated" ||
        event.query.queryKey[0] !== messageKey[0] ||
        event.query.state.fetchStatus !== "idle"
      )
        return
      const batch = Array.from(pending.values())
      pending.clear()
      client.setQueryData<Feed>(messageKey, (old) =>
        batch.reduce<Feed | undefined>(
          (feed, message) => addMessage(feed, message),
          old
        )
      )
    })

    function connect() {
      try {
        socket = new WebSocket(backendUrl("ws"))
      } catch {
        setStatus("error")
        return
      }
      socket.onopen = () => {
        delay = 1000
        setStatus("open")
        void client.invalidateQueries(
          { queryKey: messageKey },
          { cancelRefetch: false }
        )
      }
      socket.onmessage = (event) => {
        let message: unknown
        try {
          message = JSON.parse(event.data)
        } catch {
          return
        }
        if (!isMessage(message)) return
        if (client.isFetching({ queryKey: messageKey }))
          pending.set(message.id, message)
        client.setQueryData<Feed>(messageKey, (old) => addMessage(old, message))
      }
      socket.onclose = () => {
        setStatus("reconnecting")
        const jitter = 0.8 + Math.random() * 0.4
        timer = setTimeout(connect, delay * jitter)
        delay = Math.min(delay * 2, 30000)
      }
    }
    connect()
    return () => {
      clearTimeout(timer)
      unsubscribe()
      if (!socket) return
      socket.onopen = socket.onmessage = socket.onclose = null
      socket.close()
    }
  }, [client])

  return status
}
