import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

export const metadata: Metadata = {
  title: "3D workspace",
  description:
    "Six projects as miniature 3D labs, with demos and write-ups.",
  alternates: { canonical: "/world" },
};

export default function World() {
  return <Portfolio />;
}
