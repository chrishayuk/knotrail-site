import { Results } from "@/components/zero/othello/Results";
export const metadata = {title:"Othello pilot results",description:"Compare Othello players on common starts and inspect individual scores, search budgets and confidence intervals.",alternates:{canonical:"/zero/othello/leaderboard"}};
export default function Page() {
	return <main className="z-page"><header><h1>Othello results</h1>
		<p className="z-lede">Championship I is a pilot. Select one opponent and one population at a time.</p></header>
		<Results/>
	</main>;
}
