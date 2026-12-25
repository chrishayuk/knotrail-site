import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Hero } from "@chrishayuk/hause/components/forms/Hero";
export default function NotFound() {
	return <main><Hero kicker="404" title="NO SUCH USE" dek="Nothing is stored at this address." /><Connection text="These lead somewhere." links={[{ href: "/", label: "THE FRONT DOOR" }, { href: "/docs", label: "THE GUIDES" }]} /></main>;
}
