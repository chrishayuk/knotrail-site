import type { Metadata } from "next";
import { Stage } from "@/components/qsystems/Stage";

/** For a room or a camera. */
export const metadata: Metadata = { title: "The 1969 Machine, Step by Step", description: "The demos of the 1969 machine, one step at a time.", robots: { index: false } };
export default function Page() {
	return <main><Stage /></main>;
}
