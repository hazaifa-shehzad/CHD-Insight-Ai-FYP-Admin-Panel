"use client";

import { type PropsWithChildren, useEffect, useState } from "react";

/** Starts the single browser mock source only while the NestJS API is absent. */
export function MockServiceProvider({ children }: PropsWithChildren): React.JSX.Element | null {
  const [ready, setReady] = useState(Boolean(process.env.NEXT_PUBLIC_API_URL));

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_URL) return;
    void import("./browser").then(({ mockWorker }) => mockWorker.start({ onUnhandledRequest: "bypass" }).then(() => setReady(true)));
  }, []);

  return ready ? <>{children}</> : null;
}
