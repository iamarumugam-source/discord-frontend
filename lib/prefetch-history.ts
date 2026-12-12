import { dehydrate, QueryClient } from "@tanstack/react-query"
import { getHistory } from "@/lib/api/history"
import { historyOptions } from "@/lib/api/messages"

export async function prefetchHistory() {
  const client = new QueryClient()
  await client.prefetchInfiniteQuery({
    ...historyOptions,
    queryFn: ({ pageParam }) => getHistory(pageParam),
  })

  return dehydrate(client)
}
