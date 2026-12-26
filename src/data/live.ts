/** One line for each step of the recorded live session. The values come from the recording. */
export const LIVE_STEPS: { button: string; title: string; says: string; part: "payment" | "stock" }[] = [
	{ button: "Give it a price", title: "Waiting.", says: "The payment needs a price and two approvals. Ada has approved. The rest is missing, so it waits.", part: "payment" },
	{ button: "Grace approves", title: "Still waiting.", says: "The price is here, so the total is ready. One approval is still missing.", part: "payment" },
	{ button: "Grace withdraws", title: "Paid: 30.", says: "The second approval arrived. The payment finished on its own. Nobody had to ask again.", part: "payment" },
	{ button: "Edsger approves instead", title: "Waiting again.", says: "Take the approval away and the payment goes back to waiting.", part: "payment" },
	{ button: "Now, a short delivery", title: "Paid: 30.", says: "A different second approval works just as well.", part: "payment" },
	{ button: "What happens next?", title: "Not enough.", says: "The shop expected 10 and got 3. The buyer has noticed.", part: "stock" },
	{ button: "Fix the delivery report", title: "It fixed itself.", says: "The buyer connected the backup supplier. Nobody drew that wire. Stock is now 7.", part: "stock" },
	{ button: "Start again", title: "As if it never happened.", says: "The delivery was really 12. Correct it, and the extra wire is gone, because it was never needed.", part: "stock" },
];
