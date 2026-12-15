import { Metadata } from "next";
import { TracerStudyForm } from "@/components/dashboard/alumni/tracer-study-form";

export const metadata: Metadata = {
  title: "Tracer Study | Dashboard FT UWKS",
};

export default function TracerStudyDashboardPage() {
  return <TracerStudyForm />;
}
