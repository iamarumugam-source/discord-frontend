"use client"

import { useMessageSocket, type SocketStatus } from "@/hooks/use-message-socket"
import { createContext, useContext } from "react"

const SocketContext = createContext<SocketStatus>("connecting")

export function useSocketStatus() {
  return useContext(SocketContext)
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const status = useMessageSocket()
  return (
    <SocketContext.Provider value={status}>{children}</SocketContext.Provider>
  )
}
