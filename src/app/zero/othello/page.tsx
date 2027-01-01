import { Match } from "@/components/zero/othello/Match";
export const metadata = {title:"Play Othello",description:"Challenge Zero in Othello. Choose a frozen player and inspect its predictions on your board.",alternates:{canonical:"/zero/othello"}};
export default function Page(){
	return <main className="z-page"><header><h1>Play Othello</h1>
		<p className="z-lede">Trap the other colour between two of your discs to flip it. Which pieces can you keep?</p></header>
		<Match />
	</main>;
}
