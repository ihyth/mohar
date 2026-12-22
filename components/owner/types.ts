import type { Problem } from "@/lib/cafe/form";

/** What a form action sends back: in the app a server action, in the Pages demo a plain function. */
export type Saved = { ok: true; message: string } | { ok: false; problem: Problem } | null;
export type Made = { ok: true; name: string; role: "owner" | "staff"; link: string } | { ok: false; problem: Problem } | null;
export type FormAction<S> = (state: S, form: FormData) => Promise<S>;
