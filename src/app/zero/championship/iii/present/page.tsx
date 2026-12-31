import { RematchFilm } from "@/components/zero/RematchFilm";
const title = "Championship III · Presentation";
const description = "Step through the Connect Four rematch between Zero and native ARENA. Reveal the four clocks and the plain search comparison at your own pace.";
export const metadata = {
	title,
	description,
	openGraph: { title, description, url: "/zero/championship/iii/present", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
	robots: { index: false },
};
export default function Page() {
	return <RematchFilm />;
}
