"use client";

import { RouteError } from "@/src/components/common/RouteError";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Couldn't load this ward"
      description="The beds for this ward couldn't be retrieved. This is usually temporary."
    />
  );
}
