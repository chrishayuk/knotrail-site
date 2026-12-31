import type { Metadata } from "next";
import { ZeroNav } from "@/components/zero/ZeroNav";
import "./zero.css";
import "./rematch.css";

export const metadata: Metadata = { title: { default: "Knotrail Zero: Can Intelligence Be Built Without Neural Networks?", template: "%s | Knotrail Zero" } };
/** Zero has an atmosphere of its own, dark in both modes, inside the house. */
export default function ZeroLayout({ children }: { children: React.ReactNode }) {
	return <div className="zero"><ZeroNav />{children}</div>;
}
