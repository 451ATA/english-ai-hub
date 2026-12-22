import type { Metadata } from "next";
import { Library } from "@/features/library/Library";

export const metadata: Metadata = { title: "Library" };

export default function Page() {
  return <Library />;
}
