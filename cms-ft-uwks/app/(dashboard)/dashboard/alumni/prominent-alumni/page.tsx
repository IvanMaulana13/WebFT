import { Metadata } from "next";
import { ProminentAlumniGrid } from "@/components/dashboard/alumni/prominent-alumni-grid";

export const metadata: Metadata = {
  title: "Prominent Alumni | Dashboard FT UWKS",
};

export default function ProminentAlumniPage() {
  return <ProminentAlumniGrid />;
}
