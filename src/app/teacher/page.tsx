import type { Metadata } from "next";
import { Suspense } from "react";
import { TeacherTools } from "@/features/teacher/TeacherTools";

export const metadata: Metadata = { title: "Teacher tools" };

export default function Page() {
  return (
    <Suspense>
      <TeacherTools />
    </Suspense>
  );
}
