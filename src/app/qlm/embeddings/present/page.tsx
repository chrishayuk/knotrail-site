import { EmbeddingsFilm } from "@/components/qlm/EmbeddingsFilm";
const title = "Embeddings · Presentation";
const description = "Explore the clues behind a prediction in a presenter-controlled QLM lesson.";
export const metadata = {
	title,
	description,
	robots: { index: false },
	openGraph: { title, description, url: "/qlm/embeddings/present", type: "website", siteName: "Knotrail" },
	twitter: { card: "summary", title, description },
};
export default function Page() {
	return <EmbeddingsFilm />;
}
