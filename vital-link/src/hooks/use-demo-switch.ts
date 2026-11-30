"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import type { Role } from "@prisma/client";
import {
  DEMO_MODE,
  DEMO_PASSWORD,
  getDemoStep,
  type DemoAccount,
} from "@/src/lib/demo";

export function useDemoSwitch() {
  const router = useRouter();
  const [switchingTo, setSwitchingTo] = useState<Role | null>(null);
  const [isNavigating, startTransition] = useTransition();

  async function switchTo(account: DemoAccount) {
    setSwitchingTo(account.role);

    // A real credentials sign-in: it replaces the current session cookie,
    // so there is no need to sign out first.
    const result = await signIn("credentials", {
      email: account.email,
      password: DEMO_PASSWORD,
      redirect: false,
    });

    if (!result?.ok || result.error) {
      setSwitchingTo(null);
      toast.error("Could not switch role. Please try again.");
      return;
    }

    startTransition(() => {
      router.push(account.home);
      router.refresh();
    });
    setSwitchingTo(null);
  }

  /**
   * Success toast that, in demo mode, points the reviewer to the role that
   * picks the patient up next, with a one-click switch.
   */
  function announce(
    message: string,
    fromRole: Role,
    options: { id?: string | number } = {}
  ) {
    const step = DEMO_MODE ? getDemoStep(fromRole) : null;

    if (!step) {
      toast.success(message, options);
      return;
    }

    toast.success(message, {
      ...options,
      description: `Next step: ${step.next.title}. ${step.next.task}`,
      duration: 12_000,
      action: {
        label: `Switch to ${step.next.title}`,
        onClick: () => switchTo(step.next),
      },
    });
  }

  return {
    switchTo,
    announce,
    pendingRole: switchingTo,
    isSwitching: switchingTo !== null || isNavigating,
  };
}
