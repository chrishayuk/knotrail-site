import Image from "next/image";

/** One real screen from the Mac app and a line saying what to look at. */
export function Screen({ file, alt, title, text, wide = false }: { file: string; alt: string; title: string; text: string; wide?: boolean }) {
	const tour = file.startsWith("tour"), live = file.startsWith("try");
	return (
		<figure className={wide ? "col-span-12" : "col-span-12 md:col-span-6"}>
			<a href={`/app/${file}.webp`} aria-label={`${title} Open the full-size picture`}><Image src={`/app/${file}.webp`} alt={alt} width={tour ? 1828 : live ? 1960 : 2640} height={tour ? 1432 : live ? 1258 : 1600} sizes={wide ? "100vw" : "(min-width: 768px) 50vw, 100vw"} className="w-full h-auto border" style={{ borderColor: "var(--color-mist)" }} /></a>
			<figcaption className="mt-4"><span className="voice-editorial text-2xl block">{title}</span><span className="voice-system text-base opacity-80 block mt-1">{text}</span></figcaption>
		</figure>
	);
}
