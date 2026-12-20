import { notFound } from "next/navigation";
import { StampDemo } from "./StampDemo";

export const metadata = { title: "KolamCard test" };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <StampDemo />;
}
