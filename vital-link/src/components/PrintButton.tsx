"use client";

import { Printer } from "lucide-react";
import { Button } from "./ui/button";

export default function PrintButton() {
  return (
    <Button variant="outline" onClick={() => window.print()}>
      <Printer /> Print or save as PDF
    </Button>
  );
}
