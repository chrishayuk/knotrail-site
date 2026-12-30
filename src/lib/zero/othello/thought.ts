/**
 * One learned computation of Zero V, on two boards from the 1,024 solved endgames.
 * Taking it out changes 73 of the 1,024 moves. Six get worse, nine get better, and 58 lead to the same result.
 * The test runs the engine and checks all of this except the count, which needs the whole set.
 */
export const TERM = 1000;
export const COUNTS = { boards: 1024, changed: 73, worse: 6, better: 9, same: 58 };
export const THOUGHTS = [
	{ name: "Board 1", path: [37,43,50,21,20,51,18,49,22,29,45,38,31,19,44,46,55,11,4,30,39,23,54,9,0,62,10,53,47,3,15,5,12,1,42,25,57,13,56,14,63,52,61,34,59,60,6,8,17,58,16,7,41,40],
		with: 48, without: 33, wins: [2, 26, 48], board: "BW.WWWWWBWWWWWWBBBBBBWBB.B.WWWBB..BWWWBBWWWWWWBB.WWWWWBBBBWWWBBB" },
	{ name: "Board 2", path: [37,43,26,29,34,25,33,42,18,20,19,32,21,17,41,12,50,52,10,22,15,48,24,23,11,58,4,16,61,44,45,53,38,5,49,56,6,9,13,60,2,62,3,31,47,30,0,40,51,7,59,46,54,55],
		with: 8, without: 63, wins: [39, 63], board: "B.BBBBBW.BBBBB.WWWBWBBWWWWWBWWWWWWWBBWW.WWWBWBWBWWWWWWWWW.WBWWW." },
];
