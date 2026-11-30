"use client";

import { Check, ChevronDown, Users } from "lucide-react";
import { DEMO_ACCOUNTS, getDemoStep } from "@/src/lib/demo";
import { useDemoSwitch } from "@/src/hooks/use-demo-switch";
import { Spinner } from "../ui/spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ROLE_ICONS } from "./roleIcons";

export default function DemoRoleSwitcher({ role }: { role?: string }) {
  const { switchTo, isSwitching } = useDemoSwitch();
  const current = getDemoStep(role);

  return (
    <div className="ml-auto flex items-center gap-3 pr-4 min-w-0">
      {current && (
        <p className="hidden md:block text-sm text-muted-foreground truncate">
          <span className="font-medium text-foreground">
            Step {current.step} of {current.total}:
          </span>{" "}
          {current.account.task}
        </p>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Switch demo role"
            disabled={isSwitching}
            className="shrink-0 flex items-center gap-2 h-8 px-2.5 rounded-md border bg-card text-sm font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isSwitching ? (
              <Spinner className="w-4 h-4" />
            ) : (
              <Users className="size-4 text-muted-foreground" />
            )}
            <span className="truncate max-w-[9rem] sm:max-w-none">
              {current ? current.account.title : "Switch role"}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
            Demo mode: switch staff member to follow the patient journey
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {DEMO_ACCOUNTS.map((account, index) => {
            const Icon = ROLE_ICONS[account.role];
            const isCurrent = account.role === role;

            return (
              <DropdownMenuItem
                key={account.role}
                disabled={isCurrent}
                onSelect={() => switchTo(account)}
                className="items-start gap-3 py-2 cursor-pointer"
              >
                <span className="mt-0.5 shrink-0 text-muted-foreground">
                  {Icon && <Icon className="w-4 h-4" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    {index + 1}. {account.title}
                    {isCurrent && <Check className="size-3.5 text-primary" />}
                  </span>
                  <span className="block text-xs text-muted-foreground leading-snug">
                    {account.task}
                  </span>
                </span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
