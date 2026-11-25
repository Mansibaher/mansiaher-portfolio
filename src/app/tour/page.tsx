import type { Metadata } from "next";
import { TourShell } from "@/components/tour/TourShell";
import { TourStory } from "@/components/tour/TourStory";
import "./tour.css";

const description =
  "A scroll-driven flight through Mansi Aher's four flagship projects: DevPilot AI, AI-Enabled Water Leak Detection, AI Knowledge Copilot and a Brain Tumor MRI Classifier.";

export const metadata: Metadata = {
  title: "3D project tour",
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
