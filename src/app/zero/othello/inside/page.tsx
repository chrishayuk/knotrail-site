import { Inside } from "@/components/zero/othello/Inside";
import { Present } from "@/components/zero/othello/Studies";
export const metadata = {title:"Inside Othello",description:"Test rejected alternatives, challenge a prediction and trace a win Zero missed.",alternates:{canonical:"/zero/othello/inside"}};
export default function Page(){
	return <main className="z-page"><header><h1>Change Zero’s mind</h1>
		<p className="z-lede">Change one piece of what Zero learned, and see what breaks and what gets better. The first experiment runs live. The others replay recorded ones, from several different versions of Zero.</p>
		<Present page="inside" /></header><Inside/>
	</main>;
}
