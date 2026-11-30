import type { Metadata } from "next";
import NewPatientForm from "@/src/components/NewPatientFrom";
import { PageHeader } from "@/src/components/common/PageHeader";

export const metadata: Metadata = { title: "Triage admission" };

export default function Triage() {
  return (
    <div className="max-w-5xl">
      <PageHeader
        title="Triage admission"
        description="Record the patient's details and first observations. They join the bed bureau queue once admitted."
      />
      <NewPatientForm />
    </div>
  );
}
