"use client"

import {
  Chatting01Icon,
  Moon02Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useSocketStatus } from "@/components/chat/socket-provider"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const statusLabels = {
  open: "Live",
  connecting: "Connecting",
  reconnecting: "Reconnecting",
  error: "Connection error",
}

export function Navbar() {
  const status = useSocketStatus()
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="shrink-0 border-b bg-card">
      <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-2 px-3 sm:px-5">
        <h1 className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <HugeiconsIcon
            icon={Chatting01Icon}
            aria-hidden="true"
            className="size-9 shrink-0 rounded-xl bg-indigo-600 p-1.5 text-white shadow-sm"
          />
          <span className="truncate">Discord feed</span>
        </h1>
        <span
          role="status"
          className={cn(
            "ml-auto inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
            status === "open"
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : status === "error"
                ? "bg-red-500/10 text-red-700 dark:text-red-400"
                : "bg-amber-500/10 text-amber-800 dark:text-amber-400"
          )}
        >
          <span aria-hidden="true" className="relative size-2">
            {status === "open" && (
              <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-40 motion-reduce:animate-none" />
            )}
            <span className="absolute inset-0 rounded-full bg-current" />
          </span>
          {statusLabels[status]}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Toggle light and dark mode"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <HugeiconsIcon
            icon={Moon02Icon}
            aria-hidden="true"
            className="dark:hidden"
          />
          <HugeiconsIcon
            icon={Sun03Icon}
            aria-hidden="true"
            className="hidden dark:block"
          />
        </Button>
      </div>
    </header>
  )
}
