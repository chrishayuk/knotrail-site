// Keep the conventions of recorded exports out of the live engine.
export const rawBoard = (s:string)=>s.toUpperCase().replaceAll("X","B").replaceAll("O","W");
export const cell = (s:string) => s.charCodeAt(0)-65+8*(+s[1]-1);
export function interactionBoard(row:{path:number[];states:number[][]},mask:number){
	const whiteToMove = (row.path.length+3)%2===1;
	return row.states[mask].map(v=>v ? (v%2===1)===whiteToMove?"W":"B":".").join("");
}
export function coordinates(i:number,n:number) {
	return (i%n>=26?"A":"")+String.fromCharCode(65+i%n%26)+(1+Math.floor(i/n));
}
