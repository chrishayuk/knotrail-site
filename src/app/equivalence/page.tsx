import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Question } from "@chrishayuk/hause/components/forms/Question";
import { Clause, Room } from "@/components/Exhibit";
import { Substitution } from "@/components/Substitution";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/equivalence");

export default function Page() {
	return (
		<Chapter slug="/equivalence">
			<Statement text="Equal current outputs never imply equivalent future computation." />
			<Observation label="WHERE IT BITES" text="You find a smaller formula that gives the right answer. You swap it in, the total is unchanged, and the saving is real. Then someone edits the input. The two formulas were never the same. They had only agreed at the point where you looked." />
			<Room kicker="ONE CELL, TWO CANDIDATES" headline="B1 holds = A1 + A1. Try to replace it."><Substitution /></Room>
			<Refusal kicker="THE RULE, APPLIED" title="NOT ON ONE ANSWER" lines={["a result is not reused because its value matches", "a replacement is not accepted because one output matches", "three matching edits are evidence for three edits"]} principle="Ask what else could still tell them apart." />
			<Clause quotes={[["compute", "Causes"], ["substitution", "Taking it back"], ["roadmap", "Goal 4 acceptance test"]]} />
			<Question status="ONGOING" text="What evidence would make a replacement safe?" detail="Since v0.5.0 Knotrail can try a replacement, keep the evidence, test it again later and take it back. Its calls can still change, and it only covers what you tested. The table above is an illustration in this page and does not run Knotrail." />
			<Connection text="A rule this strict has to be paid for. The next act is about the bill." links={[{"href":"/demos#swap","label":"DEMO: SWAP A PART, SWAP IT BACK"},{"href":"/demos#reason","label":"DEMO: SAME ANSWER, DIFFERENT REASON"},{"href":"/measurements","label":"MEASUREMENTS: WHAT IT COSTS"},{"href":"/record","label":"THE RECORD: WHAT IS STILL OPEN"}]} />
		</Chapter>
	);
}
