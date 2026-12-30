import { Match } from "@/components/zero/othello/Match";
export const metadata = {title:"Othello Arena",description:"Pair two local players, set simulation budgets and inspect a whole Othello game.",alternates:{canonical:"/zero/othello/arena"}};
export default function Page(){
	return <main className="z-page"><header><h1>Othello Arena</h1>
		<p className="z-lede">Give one player time to search. Let the other play on instinct. Step through their decisions.</p></header>
		<Match arena />
	</main>;
}
