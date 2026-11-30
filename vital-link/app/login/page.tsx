import type { Metadata } from "next";
import Link from "next/link";
import { Activity } from "lucide-react";
import LoginForm from "@/src/components/LoginForm";
import DemoAccountPicker from "@/src/components/demo/DemoAccountPicker";
import { DEMO_MODE } from "@/src/lib/demo";

export const metadata: Metadata = { title: "Sign in" };

export default function Login() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-12 sm:py-16">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-foreground"
      >
        <Activity className="size-5 text-primary" strokeWidth={2.25} />
        <span className="text-base font-semibold">Vital Link</span>
      </Link>

      <main className="w-full max-w-md rounded-lg border bg-card p-6 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Sign in
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bed management and early-warning scoring for acute wards.
        </p>

        <div className="mt-6 space-y-6">
          {DEMO_MODE && (
            <>
              <DemoAccountPicker />
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or sign in with email
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}
          <LoginForm />
        </div>
      </main>

      <p className="mt-6 text-xs text-muted-foreground">
        A portfolio project.{" "}
        <Link href="/" className="underline underline-offset-2 hover:text-foreground">
          About Vital Link
        </Link>
      </p>
    </div>
  );
}
