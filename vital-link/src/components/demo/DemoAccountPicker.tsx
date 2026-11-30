"use client";

import { ChevronRight } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/src/lib/demo";
import { useDemoSwitch } from "@/src/hooks/use-demo-switch";
import { Spinner } from "../ui/spinner";
import { ROLE_ICONS } from "./roleIcons";

export default function DemoAccountPicker() {
  const { switchTo, pendingRole, isSwitching } = useDemoSwitch();

  return (
    <section aria-labelledby="demo-heading">
      <h2 id="demo-heading" className="text-sm font-medium text-foreground">
        Explore the demo
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Sign in as each member of staff in turn to take one patient from triage
        to discharge.
      </p>

      <ol className="mt-4 divide-y overflow-hidden rounded-lg border bg-card">
        {DEMO_ACCOUNTS.map((account, index) => {
          const Icon = ROLE_ICONS[account.role];
          const isPending = pendingRole === account.role;

          return (
            <li key={account.role}>
              <button
                type="button"
                onClick={() => switchTo(account)}
                disabled={isSwitching}
                aria-label={`Explore as ${account.title}`}
                className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-60 cursor-pointer"
              >
                <span className="w-4 shrink-0 text-xs font-medium text-muted-foreground tabular">
                  {index + 1}
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {isPending ? (
                    <Spinner className="size-4" />
                  ) : (
                    Icon && <Icon className="size-4" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {account.title}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {account.task}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
