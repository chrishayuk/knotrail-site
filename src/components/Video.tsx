import tutorials from "@/data/tutorials.json";

export const TUTORIALS = tutorials;
/** The version of the Mac app on the screens and in the videos. scripts/tutorials.py draws them from these. */
export const SCREENS = "0.10.0";
/** A silent, captioned tutorial. The same captions are written out below it. */
export function Video({ slug, steps = true }: { slug: string; steps?: boolean }) {
	const t = tutorials.find((x) => x.slug === slug)!;
	return (
		<figure>
			<video controls muted playsInline preload="none" width={1280} height={800} poster={`/tutorials/${slug}.webp`} className="w-full h-auto border" style={{ borderColor: "var(--color-mist)" }} aria-label={t.title + ". A silent video with captions."}><source src={`/tutorials/${slug}.mp4`} type="video/mp4" /></video>
			<p className="voice-system text-sm opacity-65 mt-3">Made with version {SCREENS} of the Mac app.</p>
			{steps && (
				<details className="mt-4">
					<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">Read the steps instead</summary>
					<ol className="voice-system text-base leading-relaxed list-decimal pl-6 mt-2 space-y-2">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
				</details>
			)}
		</figure>
	);
}
