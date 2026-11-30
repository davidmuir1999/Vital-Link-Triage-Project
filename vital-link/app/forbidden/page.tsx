import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Lock } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { StatePanel } from "@/src/components/common/StatePanel";

export const metadata: Metadata = { title: "Access restricted" };

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-12 sm:py-16">
      <Link href="/" className="mb-8 flex items-center gap-2 text-foreground">
        <Activity className="size-5 text-primary" strokeWidth={2.25} />
        <span className="text-base font-semibold">Vital Link</span>
      </Link>
      <StatePanel
        icon={Lock}
        title="Access restricted"
        className="w-full max-w-md border-solid"
        action={
          <Button asChild>
            <Link href="/dashboard">Go to my workspace</Link>
          </Button>
        }
      >
        Your role doesn&apos;t have access to this page. Each member of staff
        only sees the parts of the hospital workflow they are responsible for.
      </StatePanel>
      <p className="mt-4 text-xs text-muted-foreground tabular">Error 403</p>
    </div>
  );
}
