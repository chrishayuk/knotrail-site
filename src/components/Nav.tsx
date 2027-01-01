import { ModeToggle } from "@chrishayuk/hause/components/ModeToggle";
import { NavShell, type NavLink } from "@chrishayuk/hause/components/NavShell";
import { ACTS, CHAPTERS } from "@/data/chapters";
import { REPO } from "@/data/docs";
import { OTHELLO_PAGES, ZERO_PAGES } from "@/data/zero/pages";

/** The main sections are in the bar. The menu lists every page, so nothing has to be hunted for. */
const LINKS: NavLink[] = [
	{ href: "/how-it-works", label: "How it works", group: "EXPLORE" },
	{ href: "/what-it-can-do", label: "What it can do", hide: "lg", group: "EXPLORE" },
	{ href: "/playground", label: "Playground", hide: "md", group: "EXPLORE" },
	{ href: "/learn", label: "Learn", group: "EXPLORE" },
	{ href: "/zero", label: "Zero", group: "EXPLORE" },
	{ href: "/qlm", label: "QLM", panelOnly: true, group: "EXPLORE" },
	{ href: "/workbench", label: "Mac app", panelOnly: true, group: "EXPLORE" },
	{ href: "/docs", label: "Docs", hide: "lg", group: "EXPLORE" },
	{ href: "/get-started", label: "Get started", boxed: true, group: "EXPLORE" },
	{ href: "/demos", label: "Demos", panelOnly: true, group: "EXPLORE" },
	{ href: "/tutorials", label: "Tutorials", panelOnly: true, group: "EXPLORE" },
	{ href: "/commands", label: "Commands", panelOnly: true, group: "EXPLORE" },
	{ href: "/new", label: "What is new", panelOnly: true, group: "EXPLORE" },
	{ href: "/compare-0-9", label: "v0.10 against v0.9", panelOnly: true, group: "EXPLORE" },
	{ href: "/from-0-9", label: "Move from v0.9", panelOnly: true, group: "EXPLORE" },
	{ href: "/from-0-8", label: "Move from v0.8", panelOnly: true, group: "EXPLORE" },
	{ href: "/evidence", label: "What Knotrail remembers", panelOnly: true, group: "EXPLORE" },
	{ href: "/memory", label: "Hold less in memory", panelOnly: true, group: "EXPLORE" },
	{ href: "/recovery", label: "When something goes wrong", panelOnly: true, group: "EXPLORE" },
	{ href: "/doubt", label: "Learned from a mistake", panelOnly: true, group: "EXPLORE" },
	{ href: "/live", label: "Graphs that wait", panelOnly: true, group: "EXPLORE" },
	{ href: "/file-format", label: "File format", panelOnly: true, group: "EXPLORE" },
	{ href: "/vindex3", label: "From VINDEX3", panelOnly: true, group: "EXPLORE" },
	{ href: "/rust", label: "Use it in Rust or Python", panelOnly: true, group: "EXPLORE" },
	{ href: "/ask", label: "Questions", panelOnly: true, group: "EXPLORE" },
	{ href: REPO, label: "GitHub", panelOnly: true, group: "EXPLORE" },
	{ href: "/carry-on", label: "Stop and carry on", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/change-the-past", label: "Change the past", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/forget", label: "Forget everything", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/long-run", label: "A hundred thousand steps", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/remember", label: "How much to remember", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/learns", label: "A graph that learns", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/went-wrong", label: "When learning goes wrong", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/what-remains", label: "What happens when you forget", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/replace", label: "Replace a computation", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/steps", label: "Steps left alone", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/what-if", label: "What if?", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/inside", label: "Inside a language model", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/reads", label: "A model that learns as it reads", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/playground#gates", label: "Logic gates", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/playground#maze", label: "Maze", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/sudoku", label: "Sudoku", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/stories", label: "A small AI", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/glimmer", label: "Explore Glimmer", panelOnly: true, group: "PLAYGROUND" },
	{ href: "/explorer", label: "Follow a graph", panelOnly: true, group: "PLAYGROUND" },
	...ZERO_PAGES.map((p): NavLink => ({ href: p.href, label: p.title, panelOnly: true, group: "ZERO · CONNECT FOUR" })),
	...OTHELLO_PAGES.map((p): NavLink => ({ href: p.href, label: p.title, panelOnly: true, group: "ZERO · OTHELLO" })),
	...ACTS.flatMap((act) => CHAPTERS.filter((c) => c.act === act.n).map((c): NavLink => ({ href: c.slug, label: c.name, panelOnly: true, group: act.title }))),
];
export function Nav() {
	return <NavShell brand={{ href: "/", label: "KNOTRAIL" }} links={LINKS} controls={<ModeToggle key="mode" />} />;
}
