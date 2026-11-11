import type { Metadata } from "next";
import { TourShell } from "@/components/tour/TourShell";
import { TourStory } from "@/components/tour/TourStory";
import { SITE_NAME } from "@/lib/site";
import "./tour.css";

const description =
  "A scroll-driven flight through Mansi Aher's four flagship projects: DevPilot AI, AI-Enabled Water Leak Detection, AI Knowledge Copilot and a Brain Tumor MRI Classifier.";

export const metadata: Metadata = {
  title: `Project World Tour · ${SITE_NAME}`,
  description,
  alternates: { canonical: "/tour" },
  openGraph: { title: "Enter Mansi's Project World", description, type: "website" },
};

export default function TourPage() {
  return (
    <TourShell>
      <TourStory />
    </TourShell>
  );
}
