"use client"

import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import { MessageRow } from "./message-row"
import { useMessages } from "@/hooks/use-messages"
import { useGroupedMessages } from "@/hooks/use-grouped-messages"

const subscribeToHydration = () => () => {}

export default function MessageList() {
  const { messages, query } = useMessages()
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false
  )
  const groups = useGroupedMessages(messages)

  if (!groups.length) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-muted-foreground">
        {query.isError ? (
          <div role="alert" className="space-y-3">
            <p>History unavailable.</p>
            <Button variant="outline" onClick={() => query.refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <p role="status">
            {query.isPending
              ? "Loading messages…"
              : "No messages in the loaded history."}
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      role="region"
      aria-label="Messages"
      className="min-h-0 flex-1 overflow-y-auto p-5"
    >
      <div className="space-y-4">
        {groups.map((group) => (
          <MessageRow key={group.at(-1)!.id} messages={group} />
        ))}
      </div>
      {query.hasNextPage && (
        <Button
          className="mx-auto mt-4 flex"
          variant="outline"
          disabled={hydrated && query.isFetching}
          onClick={() => query.fetchNextPage({ cancelRefetch: false })}
        >
          {query.isFetchingNextPage
            ? "Loading…"
            : query.isFetchNextPageError
              ? "Retry older messages"
              : "Load older messages"}
        </Button>
      )}
    </div>
  )
}
