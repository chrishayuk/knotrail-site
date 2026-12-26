import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Transformation } from "@chrishayuk/hause/components/forms/Transformation";
import { Chapter, chapterMeta } from "@/components/Chapter";
import { WiresReveal } from "@/components/WiresReveal";
export const metadata = chapterMeta("/why");

export default function Page() {
	return (
		<Chapter slug="/why">
			<WiresReveal />
			<Statement text="A connection is a thing of its own." />
			<Observation label="WHAT GOES WRONG WITHOUT THIS" text="Say you only write down “the generator feeds the switch”. Now one of the two wires is replaced with a thinner one. Your note cannot say which. Work out the power from it and you get a wrong number, with nothing to warn you." />
			<div className="wires-row"><Transformation
				kicker="THE SAME GRID, WRITTEN DOWN TWO WAYS"
				objectLabel="Generator 1 has two wires to Switch 4 and one to Switch 5"
				blockLabels={["GENERATOR 1", "1ST WIRE", "2ND WIRE", "3RD WIRE"]}
				from={{ label: "ONLY WHAT IS CONNECTED", properties: ["1 is connected to 4", "1 is connected to 5", "There is no way to tell the two wires to 4 apart"] }}
				to={{ label: "EVERY WIRE", properties: ["The 1st wire goes to 4 and has weight 1", "The 2nd wire goes to 4 and has weight 0.5", "The 3rd wire goes to 5 and has weight 1", "Change the 2nd and the others stay as they were"] }}
			/></div>
			<Observation label="WHAT KNOTRAIL DOES" text="It keeps every wire on its own numbered line, in order. It never merges two because they look alike. When you change one, it saves a new version and keeps the old one." />
			<Observation label="WHAT IT LEAVES TO YOU" text="Knotrail does not know what a generator is. It keeps the things, the connections and their history. Your program decides what they mean and what to calculate." />
			<Connection text="The quickest way to understand it is to move a wire yourself." links={[{ href: "/explorer", label: "TRY IT" }, { href: "/revisions", label: "HOW GOING BACK WORKS" }, { href: "/graph", label: "THE GRAPH, IN MORE DETAIL" }]} />
		</Chapter>
	);
}
