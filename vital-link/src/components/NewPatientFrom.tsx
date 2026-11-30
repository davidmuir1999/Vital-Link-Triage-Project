"use client";

import { useState } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import SelectSearch from "react-select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ComplaintCategoryEnum, TriageSchema } from "../lib/validations/triage";
import { calculateNEWS2 } from "../lib/calculators/news2";
import { CONSCIOUSNESS_LABELS, complaintLabel, news2Risk } from "../lib/clinical";
import { TONES } from "../lib/ui/tones";
import { createPatient } from "../actions/triage";
import { useDemoSwitch } from "../hooks/use-demo-switch";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Spinner } from "./ui/spinner";
import { StatusBadge } from "./common/StatusBadge";

type FormInput = z.input<typeof TriageSchema>;
type FormOutput = z.output<typeof TriageSchema>;
type Consciousness = FormOutput["consciousness"];

const EMPTY: FormInput = {
  firstName: "",
  lastName: "",
  nhsNumber: "",
  complaintDetails: "",
  complaintCategory: [],
  gender: undefined as unknown as FormInput["gender"],
  dob: undefined,
  respiratoryRate: "",
  isOnOxygen: false,
  hypercapnicFailure: false,
  consciousness: undefined as unknown as FormInput["consciousness"],
  heartRate: "",
  bpSystolic: "",
  temperature: "",
  oxygenSat: "",
};

const VITALS = [
  { name: "respiratoryRate", label: "Respiratory rate", unit: "/min" },
  { name: "oxygenSat", label: "SpO₂", unit: "%" },
  { name: "temperature", label: "Temperature", unit: "°C", step: "0.1" },
  { name: "bpSystolic", label: "Systolic BP", unit: "mmHg" },
  { name: "heartRate", label: "Heart rate", unit: "bpm" },
] as const;

const complaintOptions = ComplaintCategoryEnum.options.map((value) => ({
  value,
  label: complaintLabel(value),
}));

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b px-5 py-6 last:border-b-0 sm:px-6">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Live NEWS2 preview: only shown once every observation is present. */
function News2Preview({ control }: { control: Control<FormInput, unknown, FormOutput> }) {
  const [rr, hyper, sat, onO2, temp, bp, hr, avpu] = useWatch({
    control,
    name: [
      "respiratoryRate",
      "hypercapnicFailure",
      "oxygenSat",
      "isOnOxygen",
      "temperature",
      "bpSystolic",
      "heartRate",
      "consciousness",
    ],
  });

  const numbers = [rr, sat, temp, bp, hr].map((v) =>
    v === "" || v === undefined || v === null ? NaN : Number(v)
  );
  const complete = numbers.every((n) => Number.isFinite(n)) && !!avpu;
  const score = complete
    ? calculateNEWS2({
        respiratoryRate: numbers[0],
        oxygenSat: numbers[1],
        temperature: numbers[2],
        bpSystolic: numbers[3],
        heartRate: numbers[4],
        hypercapnicFailure: Boolean(hyper),
        isOnOxygen: Boolean(onO2),
        consciousness: avpu as Consciousness,
      })
    : null;
  const risk = score === null ? null : news2Risk(score);

  return (
    <div aria-live="polite">
      <p className="text-sm font-medium text-muted-foreground">NEWS2</p>
      {risk && score !== null ? (
        <>
          <div className="mt-1 flex items-center gap-3">
            <span
              className={cn(
                "text-4xl font-semibold tabular",
                risk.tone === "neutral" ? "text-foreground" : TONES[risk.tone].text
              )}
            >
              {score}
            </span>
            <StatusBadge tone={risk.tone}>{risk.label} risk</StatusBadge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{risk.response}</p>
        </>
      ) : (
        <>
          <p className="mt-1 text-4xl font-semibold text-muted-foreground/40">–</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter all observations to calculate the score.
          </p>
        </>
      )}
    </div>
  );
}

export default function NewPatientForm() {
  const { announce } = useDemoSwitch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(TriageSchema),
    mode: "onBlur",
    defaultValues: EMPTY,
  });

  async function onSubmit(data: FormOutput) {
    setIsSubmitting(true);
    const result = await createPatient({
      ...data,
      nhsNumber: data.nhsNumber.replace(/\s/g, ""),
    });
    setIsSubmitting(false);

    if (result?.error) {
      toast.error("Couldn't admit the patient. Please try again.");
      return;
    }

    announce("Patient Admitted", "TRIAGE_NURSE");
    form.reset(EMPTY);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]"
      >
        <div className="rounded-lg border bg-card">
          <Section title="Patient details">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <Input autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name</FormLabel>
                    <FormControl>
                      <Input autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nhsNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NHS number</FormLabel>
                    <FormControl>
                      <Input
                        inputMode="numeric"
                        placeholder="000 000 0000"
                        className="tabular"
                        {...field}
                        onChange={(e) => {
                          const d = e.target.value.replace(/\D/g, "").slice(0, 10);
                          field.onChange(
                            d.length > 6
                              ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
                              : d.length > 3
                                ? `${d.slice(0, 3)} ${d.slice(3)}`
                                : d
                          );
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of birth</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        name={field.name}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        value={
                          field.value
                            ? new Date(field.value as string).toISOString().split("T")[0]
                            : ""
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MALE">Male</SelectItem>
                        <SelectItem value="FEMALE">Female</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Section>

          <Section title="Observations" description="Adult NEWS2 (age 16 and over).">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {VITALS.map((v) => (
                <FormField
                  key={v.name}
                  control={form.control}
                  name={v.name}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <FormLabel className="min-w-0 truncate">{v.label}</FormLabel>
                        <span className="text-xs text-muted-foreground">{v.unit}</span>
                      </div>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          step={"step" in v ? v.step : undefined}
                          className="tabular"
                          {...field}
                          value={field.value as string | number}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <FormField
                control={form.control}
                name="consciousness"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                      <FormLabel className="min-w-0 truncate">Consciousness</FormLabel>
                      <span className="text-xs text-muted-foreground">ACVPU</span>
                    </div>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(CONSCIOUSNESS_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="mt-5 space-y-3">
              <FormField
                control={form.control}
                name="isOnOxygen"
                render={({ field }) => (
                  <FormItem className="flex items-start gap-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value as boolean}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">Receiving supplemental oxygen</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hypercapnicFailure"
                render={({ field }) => (
                  <FormItem className="flex items-start gap-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value as boolean}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-0.5">
                      <FormLabel className="font-normal">Use SpO₂ Scale 2</FormLabel>
                      <FormDescription className="text-xs">
                        Confirmed hypercapnic respiratory failure, target 88–92%.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </Section>

          <Section title="Presenting complaint">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="complaintCategory"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel htmlFor="complaints">Complaints</FormLabel>
                    <SelectSearch
                      isMulti
                      inputId="complaints"
                      placeholder="Search complaints…"
                      options={complaintOptions}
                      value={complaintOptions.filter((o) =>
                        (field.value as string[] | undefined)?.includes(o.value)
                      )}
                      onChange={(selected) => field.onChange(selected.map((o) => o.value))}
                      onBlur={field.onBlur}
                      aria-invalid={!!fieldState.error}
                      classNames={{
                        control: (state) =>
                          cn(
                            "!min-h-9 !rounded-md !border-input !bg-card !shadow-none text-sm",
                            fieldState.error && "!border-destructive",
                            state.isFocused && "!border-ring !ring-[3px] !ring-ring/50"
                          ),
                        placeholder: () => "!text-muted-foreground",
                        multiValue: () => "!rounded !bg-secondary",
                        multiValueLabel: () => "!text-secondary-foreground !text-xs",
                        menu: () => "!rounded-md !border !shadow-md text-sm",
                        option: (state) =>
                          cn(
                            "!cursor-pointer",
                            state.isFocused && "!bg-accent !text-accent-foreground",
                            state.isSelected && "!bg-primary !text-primary-foreground"
                          ),
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="complaintDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Triage notes{" "}
                      <span className="font-normal text-muted-foreground">(optional)</span>
                    </FormLabel>
                    <FormControl>
                      <textarea
                        rows={3}
                        placeholder="e.g. Pain started 2 hours ago, radiating to the left arm."
                        className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Section>
        </div>

        <aside className="rounded-lg border bg-card p-5 lg:sticky lg:top-20">
          <News2Preview control={form.control} />
          <Button type="submit" disabled={isSubmitting} className="mt-5 w-full">
            {isSubmitting && <Spinner />}
            {isSubmitting ? "Admitting…" : "Admit patient"}
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            The score is recalculated on the server when the patient is saved.
          </p>
        </aside>
      </form>
    </Form>
  );
}
