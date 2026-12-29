import type { NextConfig } from "next";

const config: NextConfig = {
	output: "standalone",
	// HAUSE ships source, so Next compiles it.
	transpilePackages: ["@chrishayuk/hause"],
	async redirects() {
		return [
			{ source: "/:path*", has: [{ type: "host", value: "www.knotrail.org" }], destination: "https://knotrail.org/:path*", permanent: true },
			// The static site's addresses.
			{ source: "/index.html", destination: "/", permanent: true },
			{ source: "/docs/index.html", destination: "/docs", permanent: true },
			// Guides that went with a part of the engine, and an operation with another name.
			{ source: "/docs/transactions-and-revisions{.html}?", destination: "/docs/ordered2", permanent: true },
			// The second championship is the default now, and so is its presentation.
			{ source: "/zero/championship/ii/present", destination: "/zero/championship/present", permanent: false },
			{ source: "/what-it-can-do/snapshot", destination: "/what-it-can-do/load", permanent: true },
			{ source: "/docs/:slug([a-z0-9-]+).html", destination: "/docs/:slug", permanent: true },
		];
	},
};
export default config;
