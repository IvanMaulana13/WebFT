import { Metadata } from "next";
import { TracerStudyForm } from "@/components/dashboard/alumni/tracer-study-form";

export const metadata: Metadata = {
  title: "Tracer Alumni | Dashboard FT UWKS",
};

export default function TracerAlumniDashboardPage() {
  return <TracerStudyForm variant="tracer-alumni" />;
}
