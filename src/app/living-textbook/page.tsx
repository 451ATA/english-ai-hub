import type { Metadata } from "next";
import { Suspense } from "react";
import { LivingTextbook } from "@/features/textbook/LivingTextbook";

export const metadata: Metadata = { title: "Living textbook" };

export default function Page() {
  return (
    <Suspense>
      <LivingTextbook />
    </Suspense>
  );
}
