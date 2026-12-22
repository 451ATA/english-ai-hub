import type { Metadata } from "next";
import { About } from "@/features/about/About";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <About />;
}
