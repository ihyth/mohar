import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoStaff } from "../Demo";

export const metadata: Metadata = { title: "Demo: who can stamp" };

export default function Page() {
  return (
    <Suspense>
      <DemoStaff />
    </Suspense>
  );
}
