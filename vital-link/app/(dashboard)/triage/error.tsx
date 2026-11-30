"use client";

import { RouteError } from "@/src/components/common/RouteError";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Couldn't load the admission form"
      description="Something went wrong while opening the triage form. Your patient hasn't been saved."
    />
  );
}
