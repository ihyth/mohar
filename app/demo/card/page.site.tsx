import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoCard } from "../Demo";

export const metadata: Metadata = { title: "Demo: your stamp card" };

export default function Page() {
  return (
    <Suspense>
      <DemoCard />
    </Suspense>
  );
}
