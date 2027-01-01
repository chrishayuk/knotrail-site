import type { Metadata } from "next";
import { QNav } from "@/components/qsystems/QNav";
import "./qsystems.css";

export const metadata: Metadata = { title: { default: "The AI That Asked Three Questions | Knotrail", template: "%s | Knotrail" } };
/** Paper for 1969 and a dark screen for now, in both modes of the house. */
export default function QLayout({ children }: { children: React.ReactNode }) {
	return <div className="q"><QNav />{children}</div>;
}
