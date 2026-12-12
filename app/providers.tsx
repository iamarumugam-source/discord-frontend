"use client"

import { useState } from "react"
import {
  type DehydratedState,
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { SocketProvider } from "@/components/chat/socket-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

type ProvidersProps = {
  children: React.ReactNode
  state: DehydratedState
}

export default function Providers({ children, state }: ProvidersProps) {
  const [client] = useState(() => new QueryClient())

  return (
    <ThemeProvider>
      <QueryClientProvider client={client}>
        <HydrationBoundary state={state}>
          <SocketProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </SocketProvider>
        </HydrationBoundary>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
