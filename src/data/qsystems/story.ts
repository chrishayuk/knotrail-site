import results from "./results.json";

export const RESULTS = results;
/** Colmerauer's own example: the sentence of his report of September 1970, pp. 36 to 40. */
export const HIS = "RICHARD CONSTATE QUE LA DESTRUCTION DE BEAUCEVILLE PAR BENOIT ETONNE GAETANE .";
export const HIS_TREE = "PI(V(CONSTATE),SN(RICHARD),PH(V(ETONNE),PH(V(DETRUIT),SN(BENOIT),SN(BEAUCEVILLE)),SN(GAETANE)))";
export const HIS_ENGLISH = "Richard notices that the destruction of Beauceville by Benoît astonishes Gaétane.";
export const VERBS: Record<string, string> = { CONSTATE: "notices", DETRUIT: "destroys", ETONNE: "astonishes" };
export const NAMES: Record<string, string> = { BENOIT: "Benoît", GAETANE: "Gaétane", RICHARD: "Richard", BEAUCEVILLE: "Beauceville" };
/** The places where a sentence can stand, by the learner's own names for them, and what they are. */
export const PLACES: { context: string; name: string; example: string }[] = [
	{ context: "[]", name: "A whole sentence", example: "…" },
	{ context: "[0,[0,1],true]", name: "Who does it, said first", example: "… CONSTATE" },
	{ context: "[1,[0,1],true]", name: "What it is done to, said last", example: "CONSTATE …" },
	{ context: "[1,[1,0],true]", name: "What it is done to, said first", example: "… EST CONSTATE" },
	{ context: "[0,[1,0],true]", name: "Who does it, after PAR", example: "EST CONSTATE PAR …" },
	{ context: "[1,[1,0],false]", name: "After a noun and DE", example: "LA CONSTATATION DE …" },
	{ context: "[0,[1,0],false]", name: "After a noun and PAR", example: "LA CONSTATATION … PAR …" },
];
/** The sixteen rules of the report, as rebuilt in q-systems, examples/paraphrase.q. A test compares them. */
export const LISTING: { note: string; rules: string[] }[] = [
	{ note: "FORME ACTIVE OU PASSIVE", rules: ["PI(V(A*),I*,J*) == SUJ + I* + V(A*) + OBJ + J*.", "             -- == SUJ + J* + EST + V(A*) + PPA + I*."] },
	{ note: "NOMINALISATION D UNE PHRASE", rules: ["PH(V(A*),I*,J*) == SN(V(A*)) + DDE + J* + PPA + I*."] },
	{ note: "FORMES DEFINITIVES DES PREPOSITIONS", rules: ["SUJ + PH(U*) == LE + FAIT + QUE + PI(U*).", "OBJ + PH(U*) == QUE + PI(U*).", "PPA + PH(U*) == PAR + LE + FAIT + QUE + PI(U*).", "DDE + PH(U*) == DE + CE + QUE + PI(U*).", "SUJ + SN(I*) == N(I*).", "OBJ + SN(I*) == N(I*).", "PPA + SN(I*) == PAR + N(I*).", "DDE + SN(I*) == DE + N(I*)."] },
	{ note: "NOMS CONCRETS", rules: ["N(A*) == A* / A* -DANS- BEAUCEVILLE,BENOIT,GAETANE,RICHARD."] },
	{ note: "NOMS ABSTRAITS", rules: ["N(V(DETRUIT)) == LA + DESTRUCTION.", "N(V(ETONNE)) == L + ETONNEMENT.", "N(V(CONSTATE)) == LA + CONSTATATION."] },
	{ note: "VERBES", rules: ["V(A*) == A* / A* -DANS- DETRUIT,ETONNE,CONSTATE."] },
];
export const PAGES = [
	{ href: "/qsystems/machine", name: "The machine", title: "A trillion sentences on eighty arrows", text: "What Alain Colmerauer worked out in Montréal in 1969, and the sixteen rules he wrote for it." },
	{ href: "/qsystems/questions", name: "Three questions", title: "Which three would you ask?", text: "The learner needs three answers to understand this French. See whether you can do it in three." },
	{ href: "/qsystems/learning", name: "First attempt", title: "The good teacher", text: "The learner that came before: 158 lessons with every correct answer, sentences deeper than any of them, and a guess." },
	{ href: "/qsystems/speaking", name: "Speaking", title: "It understands. It can't speak", text: "Three learned grammars pass every reading test. Two of them talk nonsense." },
	{ href: "/qsystems/evidence", name: "Evidence", title: "Take a lesson back", text: "Remove one example. The answers that rest on it wait, and the others carry on." },
	{ href: "/qsystems/limits", name: "Limits", title: "What did you mean?", text: "Take three small words out of French, and one sentence can mean two things. Then it has to ask you. Also what it was given, and how to check all of this." },
];
