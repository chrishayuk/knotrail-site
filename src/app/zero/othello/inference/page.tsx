import { Inference } from "@/components/zero/othello/Inference";
import { Present } from "@/components/zero/othello/Studies";
export const metadata = {title:"Forty rounds of inference",description:"Step through the same acquired relationships on Othello boards from eight to thirty-two squares across.", alternates:{canonical:"/zero/othello/inference"}};
export default function Page(){
	return <main className="z-page"><header><h1>How far can one rule travel?</h1>
		<p className="z-lede">Zero learned on 8×8 boards. We kept the relationships fixed and gave them a board with sixteen times as many squares. Follow one chain of conclusions.</p>
		<Present page="inference" /></header>
		<Inference />
	</main>;
}
