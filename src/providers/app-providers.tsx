"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { type PropsWithChildren, useState } from "react";
import { IconContext } from "react-icons";
import { Toaster } from "sonner";

import { createQueryClient } from "@/lib/query/query-client";
import { MockServiceProvider } from "@/mocks/mock-service-provider";

const iconContext = {
  className: "shrink-0",
  size: "18",
};

export function AppProviders({ children }: PropsWithChildren): React.JSX.Element {
  const [queryClient] = useState(createQueryClient);

  return (
    <IconContext.Provider value={iconContext}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <QueryClientProvider client={queryClient}>
          <MockServiceProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              classNames: {
                toast: "border-border bg-popover text-popover-foreground shadow-clinical",
                description: "text-muted-foreground",
                actionButton: "bg-primary text-primary-foreground",
                cancelButton: "bg-muted text-muted-foreground",
              },
            }}
          />
          </MockServiceProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </IconContext.Provider>
  );
}
