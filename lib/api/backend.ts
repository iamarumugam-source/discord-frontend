export function backendUrl(endpoint: "messages" | "ws") {
  const base = process.env.NEXT_PUBLIC_BACKEND_URL
  if (!base) throw new Error("NEXT_PUBLIC_BACKEND_URL is required")

  const url = new URL(base)
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must use HTTP or HTTPS")
  }

  url.pathname = url.pathname.replace(/\/+$/, "") + "/" + endpoint
  url.search = ""
  url.hash = ""
  if (endpoint === "ws") {
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:"
  }
  return url
}
