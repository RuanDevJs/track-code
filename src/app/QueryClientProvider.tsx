"use client"
import { QueryClient, QueryClientProvider as QueryProvider } from "@tanstack/react-query"

export default function QueryClientProvider({ children }: React.PropsWithChildren) {
  const queryClient = new QueryClient();
  return (
    <QueryProvider client={queryClient}>
      {children}
    </QueryProvider>
  )
}
