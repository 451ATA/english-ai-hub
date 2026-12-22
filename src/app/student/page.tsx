import type { Metadata } from "next";
import { Suspense } from "react";
import { StudentPractice } from "@/features/student/StudentPractice";

export const metadata: Metadata = { title: "Practice" };

export default function Page() {
  return (
    <Suspense>
      <StudentPractice />
    </Suspense>
  );
}
