import type { ReactNode } from "react";

/** The evidence, for whoever asks. */
export function More({ title, children }: { title: string; children: ReactNode }) {
	return <details className="z-more"><summary>{title}</summary><div>{children}</div></details>;
}
