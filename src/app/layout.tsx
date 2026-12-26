import type { Metadata } from "next";
import localFont from "next/font/local";
import { JsonLd } from "@chrishayuk/hause/components/JsonLd";
import { modeScript } from "@chrishayuk/hause/mode";
import { webSiteLd } from "@chrishayuk/hause/seo";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { SITE } from "@/data/citation";
import { REPO } from "@/data/docs";
import "./globals.css";

// Kept in the project, so a build never waits on a font server.
const fraunces = localFont({ src: "../fonts/Fraunces.woff2", variable: "--font-fraunces", weight: "100 900", adjustFontFallback: "Times New Roman" });
const inter = localFont({ src: "../fonts/Inter.woff2", variable: "--font-inter", weight: "100 900" });
const geistMono = localFont({ src: "../fonts/GeistMono.woff2", variable: "--font-geist-mono", weight: "100 900" });

const DESCRIPTION = "An open-source engine for versioned, incremental and auditable computation in Rust. Change one step, redo only what it affects, and keep every version.";
export const metadata: Metadata = {
	metadataBase: new URL(SITE),
	title: { default: "Knotrail: See What a Change Affects | Computational Graphs in Rust", template: "%s | Knotrail" },
	description: DESCRIPTION,
	icons: { icon: "/icon.svg" },
	openGraph: { siteName: "Knotrail", type: "website" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className={`${fraunces.variable} ${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
			<head>
				<JsonLd data={webSiteLd({ name: "Knotrail", url: SITE, description: DESCRIPTION })} />
				<script dangerouslySetInnerHTML={{ __html: modeScript("dark") }} />
			</head>
			<body className="antialiased">
				<Nav />
				{children}
				<footer className="hause-grid py-10 border-t" style={{ borderColor: "var(--color-mist)" }}>
					<div className="col-span-12 flex flex-wrap items-baseline justify-between gap-4 voice-evidence text-xs opacity-60">
						<p>KNOTRAIL · APACHE-2.0</p>
						<p className="flex flex-wrap gap-6"><a href={REPO}>GITHUB</a><Link href="/record">STATUS</Link><Link href="/cite">CITE</Link><a href="https://hause.design">SET IN HAUSE →</a><a href="https://chrishayuk.com">CHRISHAYUK →</a></p>
					</div>
				</footer>
			</body>
		</html>
	);
}
