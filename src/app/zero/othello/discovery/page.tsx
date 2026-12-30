import { Discovery } from "@/components/zero/othello/Discovery";
import { Present } from "@/components/zero/othello/Studies";
export const metadata = {title:"Discovering permanence",description:"See how an Othello learner found persistent discs, then used those discoveries to infer more.",alternates:{canonical:"/zero/othello/discovery"}};
export default function Page(){
	return <main className="z-page"><header><h1>What can never change?</h1>
		<p className="z-lede">An Othello disc can change hands many times. Could Zero learn to spot a disc that will stay the same colour?</p>
		<Present page="discovery" /></header>
		<Discovery />
	</main>;
}
