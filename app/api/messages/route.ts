import { getHistory } from "@/lib/api/history"

export async function GET(request: Request) {
  const before = new URL(request.url).searchParams.get("before")
  if (before !== null && !/^\d+-\d+$/.test(before)) {
    return new Response("Invalid cursor", { status: 400 })
  }
  try {
    return Response.json(await getHistory(before, request.signal))
  } catch {
    return new Response("History unavailable", { status: 502 })
  }
}
