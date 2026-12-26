/** Our own puzzle. 24 numbers are given, and it is stuck until square 76 is filled. */
export const PUZZLE = "060027000400100008000000030680000003700532000040006090000405000800070500200000700";
export const SPOT = 76, RIGHT = 1, WRONG = 8;

/** Groups count rows, then columns, then boxes, as playground/sudoku does. */
export const groupName = (g: number) => (g < 9 ? "row " + (g + 1) : g < 18 ? "column " + (g - 8) : ["top left", "top middle", "top right", "middle left", "centre", "middle right", "bottom left", "bottom middle", "bottom right"][g - 18] + " box");
export const inGroup = (g: number) => (g < 18 ? "in " : "in the ") + groupName(g);
export const squareName = (c: number) => `row ${Math.floor(c / 9) + 1}, column ${(c % 9) + 1}`;
export const put = (board: string, c: number, digit: number) => board.slice(0, c) + digit + board.slice(c + 1);
