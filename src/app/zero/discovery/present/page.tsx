import type { Metadata } from "next";
import { Stage } from "@/components/zero/Stage";

/** For a room or a camera. Nothing is given away before it is asked for. */
export const metadata: Metadata = { title: "The Discovery, Step by Step", description: "How Knotrail Zero found a pattern and built on it, one step at a time.", robots: { index: false } };
export default function Page() {
	return <main><Stage /></main>;
}
