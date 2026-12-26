import { ModeToggle } from "@chrishayuk/hause/components/ModeToggle";
import { NavShell, type NavLink } from "@chrishayuk/hause/components/NavShell";
import { ACTS, CHAPTERS } from "@/data/chapters";
import { REPO } from "@/data/docs";

/** The main sections are in the bar. The menu lists every page, so nothing has to be hunted for. */
const LINKS: NavLink[] = [
	{ href: "/how-it-works", label: "How it works", group: "EXPLORE" },
	{ href: "/what-it-can-do", label: "What it can do", hide: "lg", group: "EXPLORE" },
	{ href: "/explorer", label: "Try it", group: "EXPLORE" },
	{ href: "/workbench", label: "Mac app", hide: "md", group: "EXPLORE" },
	{ href: "/docs", label: "Docs", group: "EXPLORE" },
	{ href: "/get-started", label: "Get started", boxed: true, group: "EXPLORE" },
	{ href: "/demos", label: "Demos", panelOnly: true, group: "EXPLORE" },
	{ href: "/tutorials", label: "Tutorials", panelOnly: true, group: "EXPLORE" },
	{ href: "/commands", label: "Commands", panelOnly: true, group: "EXPLORE" },
	{ href: "/live", label: "Graphs that wait", panelOnly: true, group: "EXPLORE" },
	{ href: "/file-format", label: "File format", panelOnly: true, group: "EXPLORE" },
	{ href: "/playground", label: "Playground", panelOnly: true, group: "EXPLORE" },
	{ href: "/stories", label: "A small AI", panelOnly: true, group: "EXPLORE" },
	{ href: "/sudoku", label: "Sudoku", panelOnly: true, group: "EXPLORE" },
	{ href: "/glimmer", label: "Explore Glimmer", panelOnly: true, group: "EXPLORE" },
	{ href: "/vindex3", label: "From VINDEX3", panelOnly: true, group: "EXPLORE" },
	{ href: "/ask", label: "Questions", panelOnly: true, group: "EXPLORE" },
	{ href: REPO, label: "GitHub", panelOnly: true, group: "EXPLORE" },
	...ACTS.flatMap((act) => CHAPTERS.filter((c) => c.act === act.n).map((c): NavLink => ({ href: c.slug, label: c.name, panelOnly: true, group: act.title }))),
];
export function Nav() {
	return <NavShell brand={{ href: "/", label: "KNOTRAIL" }} links={LINKS} controls={<ModeToggle />} />;
}
