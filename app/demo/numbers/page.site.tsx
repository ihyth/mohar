import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoNumbers } from "../Demo";

export const metadata: Metadata = { title: "Demo: how the cafe is doing" };

export default function Page() {
  return (
    <Suspense>
      <DemoNumbers />
    </Suspense>
  );
}
