import type { Read } from "./inside";

/** The two texts of Knotrail's own example. The model was trained on stories like the second, and on nothing like the first. */
export const PUMP = "The pump has two valves. The inlet valve lets water into the tank and the outlet valve lets water out of the tank. Before you start the pump, open the inlet valve and close the outlet valve. Check the gauge. If the gauge shows less than two bars, wait until the tank is full. When the gauge shows two bars, open the outlet valve slowly. If the pump makes a loud noise, close the outlet valve, stop the pump and check the filter. A dirty filter lets air into the pump. Clean the filter, close the drain and start the pump again. Every month, stop the pump, close the inlet valve, open the drain and let the water out of the tank. Then clean the filter, check the gauge and close the drain. Never open the drain while the pump is running. Never close the inlet valve while the outlet valve is open.";
export const STORY = "Once upon a time there was a little boat named Pip. Pip lived in a small blue bay with an old tug named Gus. Every day Pip asked Gus, \"Can I go out to the big sea?\" Gus said, \"Not yet, little Pip. First you must learn to turn in the wind.\" So Pip went to the red buoy and turned. The wind pushed him and he hit the red buoy. Pip was sad. Gus said, \"Try again, little Pip.\" Pip went to the red buoy and turned again. This time he did not hit the red buoy. Gus was happy. The next day the wind was strong and a small duck was lost near the red buoy. Pip went out, turned in the wind and took the duck home. \"Thank you, little Pip,\" said the duck. Gus smiled and said, \"Now you can go out to the big sea.\" And Pip went out to the big sea with Gus and the duck.";
/** The token that Knotrail's example hears in place of another, " time". */
export const MISHEARD = " time";

/** The mean of what there is so far, after each tick. The first tick has no loss, and gives null. */
export function running(losses: (number | null)[]): (number | null)[] {
	let sum = 0, count = 0;
	return losses.map((loss) => { if (loss !== null) { sum += loss; count++; } return count ? sum / count : null; });
}
/** The learner's losses had another token come at a tick: the first course up to there, then the other one. */
export const spliced = (first: Read[], other: Read[]): (number | null)[] => [...first.slice(0, other[0]?.tick ?? first.length).map((r) => r.loss), ...other.map((r) => r.loss)];
/** What the readout multiplies: the start, then what attention and feed forward of each layer add. */
export const scaleName = (at: number) => (at === 0 ? "the token and its place" : `${at % 2 ? "attention" : "feed forward"} of layer ${Math.ceil(at / 2)}`);
