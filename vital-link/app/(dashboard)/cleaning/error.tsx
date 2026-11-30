"use client";

import { RouteError } from "@/src/components/common/RouteError";

export default function Error(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Couldn't load the cleaning list"
      description="The database didn't respond. This is usually temporary."
    />
  );
}
