"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { StampCount } from "@/components/KolamCard";
import { CardForm } from "@/components/owner/CardForm";
import { Dashboard } from "@/components/owner/Dashboard";
import { Frame, type Hrefs, type Tab } from "@/components/owner/Frame";
import { Poster } from "@/components/owner/Poster";
import { SetupFlow } from "@/components/owner/SetupFlow";
import { StaffBoard, type PersonRow } from "@/components/owner/StaffBoard";
import type { Made, Saved } from "@/components/owner/types";
import { readCafe, readName } from "@/lib/cafe/form";
import { REPO_URL, SITE_URL } from "@/lib/site";
import { statsFromVisits } from "@/lib/stats/fromVisits";
import { sampleCafe } from "@/lib/stats/sample";
import { RANGES } from "@/lib/stats/shape";

/* The owner screens on GitHub Pages: the real components, with made-up numbers kept in this browser tab only. */

type Demo = { cafe: string; place: string; colour: string; reward: string; count: StampCount; people: PersonRow[] };

const KEY = "mohar-demo";
const START: Demo = {
  cafe: "Anna’s Coffee",
  place: "Adyar",
  colour: "#d21f3c",
  reward: "Free filter coffee",
  count: 8,
  people: [
    { id: "me", name: "Anna", role: "owner" },
    { id: "asha", name: "Asha", role: "staff" },
    { id: "meena", name: "Meena", role: "staff" },
    { id: "ravi", name: "Ravi", role: "staff" },
  ],
};
const HREFS: Hrefs = { numbers: "/demo/numbers/", card: "/demo/card/", staff: "/demo/staff/", poster: "/demo/poster/" };
// The made-up cards in the demo, so the stamp count is locked as it would be in a busy cafe.
const GUESTS = 90;

function useDemo() {
  const [demo, setDemo] = useState<Demo | null>(null);
  useEffect(() => {
    try {
      setDemo({ ...START, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") });
    } catch {
      setDemo(START);
    }
  }, []);
  const save = (next: Demo) => {
    sessionStorage.setItem(KEY, JSON.stringify(next));
    setDemo(next);
  };
  return [demo, save] as const;
}

function DemoFrame({ demo, tab, title, children }: { demo: Demo | null; tab: Tab; title: string; children: React.ReactNode }) {
  return (
    <Frame
      cafe={demo?.cafe ?? START.cafe}
      title={title}
      tab={tab}
      hrefs={HREFS}
      wide={tab !== "numbers" && tab !== "staff"}
      notice={
        <>
          Demo with made-up numbers. Nothing is saved. <a href={REPO_URL}>Get Mohar</a> to use it for real.
        </>
      }
    >
      {demo ? children : <p>Loading the demo…</p>}
    </Frame>
  );
}

export function DemoSetup() {
  const router = useRouter();
  const [demo, save] = useDemo();
  async function finish(_: Saved, form: FormData): Promise<Saved> {
    const cafe = readCafe(form);
    if (!cafe.ok) return { ok: false, problem: cafe.problem };
    const owner = readName(form, "owner", "Write your name.");
    if (!owner.ok) return { ok: false, problem: owner.problem };
    save({ ...cafe.value, people: [{ id: "me", name: owner.value, role: "owner" }, ...START.people.slice(1)] });
    router.push("/demo/poster/?new=1");
    return null;
  }
  return (
    <SetupFlow
      key={demo ? "ready" : "loading"}
      finish={finish}
      aside={<Link href="/demo/numbers/">Skip to the numbers</Link>}
    />
  );
}

export function DemoNumbers() {
  const [demo] = useDemo();
  const asked = useSearchParams().get("days");
  const days = RANGES.find((d) => String(d) === asked) ?? RANGES[0];
  // Worked out after the page opens, so the made-up visits are around today, not the day the site was built.
  const stats = useMemo(() => {
    if (!demo) return null;
    const now = new Date();
    const { cards, visits } = sampleCafe({ now, count: demo.count, outlet: demo.place, guests: GUESTS });
    return statsFromVisits(visits, cards, days, now);
  }, [demo, days]);
  return (
    <DemoFrame demo={demo} tab="numbers" title="How the cafe is doing">
      {stats ? <Dashboard stats={stats} rangeHref={(d) => `/demo/numbers/?days=${d}`} /> : null}
    </DemoFrame>
  );
}

export function DemoCard() {
  const [demo, save] = useDemo();
  async function saveCard(_: Saved, form: FormData): Promise<Saved> {
    const input = readCafe(form);
    if (!input.ok) return { ok: false, problem: input.problem };
    if (demo && input.value.count !== demo.count) {
      return {
        ok: false,
        problem: { field: "count", message: `Guests already have cards with ${demo.count} stamps, so the number of stamps can’t change.` },
      };
    }
    save({ ...demo!, ...input.value });
    return { ok: true, message: "Saved. Guests see the new look the next time they open their card." };
  }
  return (
    <DemoFrame demo={demo} tab="card" title="Your stamp card">
      {demo ? <CardForm key={demo.cafe} card={{ ...demo, places: 1, guests: GUESTS }} save={saveCard} /> : null}
    </DemoFrame>
  );
}

export function DemoStaff() {
  const [demo, save] = useDemo();
  async function makeLink(_: Made, form: FormData): Promise<Made> {
    const id = String(form.get("id") ?? "");
    const link = `${SITE_URL}#try`;
    const found = demo!.people.find((p) => p.id === id);
    if (found) return { ok: true, name: found.name, role: found.role, link };
    const name = readName(form, "name", "Write their name.");
    if (!name.ok) return { ok: false, problem: name.problem };
    const role = form.get("role") === "owner" ? "owner" : "staff";
    save({ ...demo!, people: [...demo!.people, { id: crypto.randomUUID(), name: name.value, role }] });
    return { ok: true, name: name.value, role, link };
  }
  const remove = (form: FormData) => save({ ...demo!, people: demo!.people.filter((p) => p.id !== form.get("id")) });
  const people = demo ? [...demo.people].sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name)) : [];
  return (
    <DemoFrame demo={demo} tab="staff" title="Who can stamp">
      <StaffBoard people={people} me="me" makeLink={makeLink} remove={remove} wifiOnly={false} />
    </DemoFrame>
  );
}

export function DemoPoster() {
  const [demo] = useDemo();
  const fresh = useSearchParams().get("new") === "1";
  return (
    <DemoFrame demo={demo} tab="poster" title={fresh ? "Your card is ready" : "Your poster"}>
      {demo ? <Poster cafe={demo} url={SITE_URL} fresh={fresh} wifiOnly={false} reachable /> : null}
    </DemoFrame>
  );
}
