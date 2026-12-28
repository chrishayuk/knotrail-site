import { Statement } from "@chrishayuk/hause/components/forms/Statement";
import { Observation } from "@chrishayuk/hause/components/forms/Observation";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Lens } from "@chrishayuk/hause/components/forms/Lens";
import { Claim } from "@chrishayuk/hause/components/forms/Claim";
import { Refusal } from "@chrishayuk/hause/components/forms/Refusal";
import { Clause, Room } from "@/components/Exhibit";
import { RunTrace } from "@/components/RunTrace";
import { RECORDED, STEPS } from "@/data/runs";
import { Chapter, chapterMeta } from "@/components/Chapter";
export const metadata = chapterMeta("/execution");

export default function Page() {
	return (
		<Chapter slug="/execution">
			<Claim status="ONGOING" text="Reuse is only worth having if the answer is the one a fresh run would give." detail="You turn it on as a feature of the library. In the tests, after every step it must match a run from nothing, bit for bit." />
			<Observation label="WHAT THIS FIXES" text="Caches are easy to fill and hard to empty. Clear too much and you repeat the work. Clear too little and you serve an answer that used to be true. The usual fix is for someone to remember what depends on what. Here the graph already knows." />
			<Lens kicker="A CHANGE, AT THREE DEPTHS" concept="Incremental execution" caption="What makes a result reusable, a recorded run, and the definition of a cause." depths={[
				{ id: "learn", label: "LEARN", hint: "what it means", content: <><Observation label="EVERY RESULT HAS A CAUSE" text="The cause is a digest of what went into a result: which operation, which version, which uses in which order, and the cause of every input. Two results can be equal and have different causes. They stay apart, because equal now is no promise about next time." /></> },
				{ id: "inspect", label: "INSPECT", hint: "work the real thing", content: <><Room kicker="A SMALL POWER GRID · RECORDED" headline="Change one line. See what had to run."><RunTrace steps={STEPS} source={RECORDED} /></Room></> },
				{ id: "spec", label: "SPEC", hint: "the words that govern it", content: <Clause quotes={[["compute","Causes"],["compute","Dependencies chosen while running"]]} /> },
			]} />
			<Statement text="The engine finds the work. The application says what the work is." />
			<Observation label="WHO DOES WHAT" text="You write the operations as deterministic functions and declare every dependency as a connection in the graph. Knotrail orders them, runs them, keeps or drops their results and can say why each one ran. It never reads your labels. It also cannot see a dependency you did not declare." />
			<Refusal kicker="WHEN A RUN DOES NOT FINISH" title="THE CALL IS REFUSED" lines={["it needed more work than you allowed, or you stopped it", "every result stays as it was", "finished steps may be remembered, so the next try can be cheaper"]} principle="A refused call changes no result." />
			<Connection text="All of this rests on one uncomfortable idea: that two equal answers may not be interchangeable." links={[{"href":"/carry-on","label":"STOP IT, AND CARRY ON LATER"},{"href":"/live","label":"GRAPHS THAT WAIT, AND A LIMIT ON WORK"},{"href":"/equivalence","label":"EQUIVALENCE: EQUAL IS NOT THE SAME"},{"href":"/measurements#compute","label":"MEASUREMENTS: WARM AGAINST COLD"},{"href":"/docs/compute","label":"THE GUIDE: INCREMENTAL EXECUTION"}]} />
		</Chapter>
	);
}
