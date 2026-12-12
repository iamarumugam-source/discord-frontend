import { Navbar } from "@/components/navbar"
import { prefetchHistory } from "@/lib/prefetch-history"
import Providers from "./providers"
import { Geist_Mono, Figtree } from "next/font/google"

import "./globals.css"
import { cn } from "@/lib/utils"

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const state = await prefetchHistory()

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        figtree.variable
      )}
    >
      <body className="flex h-dvh flex-col overflow-hidden bg-slate-100 text-foreground dark:bg-background">
        <Providers state={state}>
          <Navbar />
          <main className="mx-auto my-3 flex min-h-0 w-[calc(100%-1.5rem)] max-w-3xl flex-1 flex-col overflow-hidden rounded-3xl border bg-card shadow-lg shadow-slate-900/10 sm:my-6 sm:w-[calc(100%-3rem)] dark:shadow-black/30">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  )
}
