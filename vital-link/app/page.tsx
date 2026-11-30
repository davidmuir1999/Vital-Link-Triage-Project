import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { BedTile } from "@/src/components/common/BedTile";
import type { BedStatus } from "@/src/lib/clinical";

const journey = [
  {
    role: "Triage nurse",
    text: "Records observations at the front door. The NEWS2 score is calculated as each vital sign is entered, including SpO₂ Scale 2 for patients with hypercapnic respiratory failure.",
  },
  {
    role: "Site manager",
    text: "Sees the queue ordered by four-hour breach risk and NEWS2, and drags each patient into a free bed across every ward.",
  },
  {
    role: "Ward doctor",
    text: "Reviews the patient, updates observations and notes, prints a handover sheet for the next shift and discharges.",
  },
  {
    role: "Housekeeping",
    text: "Gets each vacated bed as a cleaning task and releases it back to the board once it is ready.",
  },
];

const engineering = [
  {
    title: "NEWS2 scoring engine",
    text: "An implementation of the Royal College of Physicians chart, scored on the server for every change and covered by unit tests at each threshold.",
  },
  {
    title: "Role-based access",
    text: "Route guards plus a role check inside every Server Action, so a request made outside the UI is still refused.",
  },
  {
    title: "Live bed board",
    text: "Supabase Realtime pushes bed moves and deteriorating observations to every open board without a refresh.",
  },
  {
    title: "Safe under contention",
    text: "A bed is claimed with a single conditional write inside a transaction, so two managers cannot fill the same bed.",
  },
  {
    title: "Audit trail",
    text: "Observations, notes, bed moves and discharges are logged against the member of staff who made them.",
  },
  {
    title: "Tested end to end",
    text: "Playwright follows one patient through all four roles on every push, alongside Jest, type-checking and linting in CI.",
  },
];

const preview: { label: string; status: BedStatus; patient?: { lastName: string; news2Score: number } }[] = [
  { label: "Bed 1", status: "AVAILABLE" },
  { label: "Bed 2", status: "OCCUPIED", patient: { lastName: "Okafor", news2Score: 8 } },
  { label: "Bed 3", status: "OCCUPIED", patient: { lastName: "Raman", news2Score: 2 } },
  { label: "Bed 4", status: "OCCUPIED", patient: { lastName: "Brennan", news2Score: 5 } },
  { label: "Bed 5", status: "CLEANING_REQUIRED" },
  { label: "Bed 6", status: "AVAILABLE" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-foreground">
            <Activity className="size-5 text-primary" strokeWidth={2.25} />
            <span className="font-semibold">Vital Link</span>
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <p className="text-sm font-medium text-primary">Portfolio project</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Bed management and early-warning scoring for acute wards
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Vital Link follows a patient from the front door to discharge,
              replacing the ward whiteboard with a shared live view of beds,
              observations and handover. It was designed with practising NHS
              doctors and nurses.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/login">
                  Try the demo <ArrowRight />
                </Link>
              </Button>
              <span className="text-sm text-muted-foreground">
                No sign-up: pick a role and go.
              </span>
            </div>
          </div>

          <figure aria-label="Preview of the bed board" className="rounded-lg border bg-card p-4">
            <figcaption className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Emergency Assessment (EAU)
              </span>
              <span className="text-xs text-muted-foreground tabular">3 of 6 occupied</span>
            </figcaption>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {preview.map((bed) => (
                <BedTile key={bed.label} {...bed} />
              ))}
            </div>
          </figure>
        </section>

        <section aria-labelledby="journey" className="border-t py-16">
          <h2 id="journey" className="text-lg font-semibold text-foreground">
            One patient, four roles
          </h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {journey.map((step, index) => (
              <li key={step.role}>
                <span className="text-sm font-medium text-muted-foreground tabular">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-medium text-foreground">{step.role}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="engineering" className="border-t py-16">
          <h2 id="engineering" className="text-lg font-semibold text-foreground">
            How it is built
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Next.js App Router with Server Actions, PostgreSQL through Prisma,
            Supabase Realtime, NextAuth and Zod.
          </p>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {engineering.map((item) => (
              <div key={item.title}>
                <dt className="font-medium text-foreground">{item.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.text}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <p>Vital Link · Built by David Muir</p>
          <p>Demonstration data only. Not for clinical use.</p>
        </div>
      </footer>
    </div>
  );
}
