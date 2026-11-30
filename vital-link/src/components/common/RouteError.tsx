"use client";

import { useEffect } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "../ui/button";
import { StatePanel } from "./StatePanel";

/** Body of every route-level error.tsx. */
export function RouteError({
  error,
  reset,
  title,
  description,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title: string;
  description: string;
}) {
  useEffect(() => {
    console.error(`${title}:`, error);
  }, [error, title]);

  return (
    <StatePanel
      icon={TriangleAlert}
      tone="danger"
      title={title}
      action={
        <Button variant="outline" onClick={() => reset()}>
          <RotateCw /> Try again
        </Button>
      }
    >
      {description}
    </StatePanel>
  );
}
