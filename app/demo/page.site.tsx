import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoSetup } from "./Demo";

export const metadata: Metadata = { title: "Try the owner screens" };

export default function Page() {
  return (
    <Suspense>
      <DemoSetup />
    </Suspense>
  );
}
