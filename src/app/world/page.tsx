import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

export const metadata: Metadata = {
  title: "3D workspace",
  description:
    "An optional interactive 3D workspace: four miniature project labs with guided demos. The main portfolio is a regular scrolling page at the site root.",
  alternates: { canonical: "/world" },
};

export default function World() {
  return <Portfolio />;
}
