import { Results } from "@/components/zero/othello/Results";
export const metadata = {title:"Othello pilot results",description:"Compare Othello players on common starts and inspect individual scores, search budgets and confidence intervals.",alternates:{canonical:"/zero/othello/leaderboard"}};
export default function Page() {
	return <main className="z-page"><header><h1>Othello results</h1>
		<p className="z-lede">Without looking ahead, Zero held its own against ordinary search with 300 simulations a move. With a little search of its own, it scored more. These are early, small tests.</p></header>
		<Results/>
	</main>;
}
