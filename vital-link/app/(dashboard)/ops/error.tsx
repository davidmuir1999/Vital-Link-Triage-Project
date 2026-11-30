"use client";

import { RouteError } from "@/src/components/common/RouteError";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Couldn't load the bed board"
      description="Live capacity and the triage queue are unavailable. This is usually a temporary database timeout."
    />
  );
}
