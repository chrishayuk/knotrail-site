/** Remounts on navigation, so every page arrives with the house entrance. */
export default function Template({ children }: { children: React.ReactNode }) {
	return <div className="route-enter">{children}</div>;
}
