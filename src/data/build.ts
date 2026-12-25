/** What this build was made from. A local build is told nothing, so it shows nothing. */
const COMMIT = process.env.NEXT_PUBLIC_COMMIT?.trim();
const BUILT = process.env.NEXT_PUBLIC_BUILT?.trim();

export function buildIdentifiers(): { label: string; value: string }[] {
	return [...(COMMIT ? [{ label: "site build", value: COMMIT.slice(0, 7) }] : []), ...(BUILT ? [{ label: "built", value: BUILT }] : [])];
}
export const buildNote = COMMIT ? ` · site build ${COMMIT.slice(0, 7)}${BUILT ? ` · ${BUILT}` : ""}` : "";
