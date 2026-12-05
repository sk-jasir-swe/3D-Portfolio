import type { Metadata } from "next";
import { StackTheSlabs } from "@/components/game/StackTheSlabs";

export const metadata: Metadata = {
  title: "Stack the Slabs",
  description: "Play the portfolio's glass and metal stacking game. Drop a slab, build a tower, and beat your personal best.",
  alternates: { canonical: "/playground/stack-the-slabs" },
};

export default function SlabGamePage() {
  return <StackTheSlabs />;
}
