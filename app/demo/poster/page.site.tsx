import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoPoster } from "../Demo";

export const metadata: Metadata = { title: "Demo: your poster" };

export default function Page() {
  return (
    <Suspense>
      <DemoPoster />
    </Suspense>
  );
}
