import type { ReactNode } from "react";
import type { Group } from "@/data/operations";

/** Small line drawings, all on one 140 by 84 sheet. The accent marks the thing that matters. */
const A = "var(--color-accent)";
const HOT = { stroke: A, strokeWidth: 3 };
const box = (x: number, y: number, on = false, w = 26, h = 18) => <rect key={x + "." + y} x={x} y={y} width={w} height={h} {...(on ? HOT : {})} fill="var(--bg)" />;

export function Drawing({ children }: { children: ReactNode }) {
	return <svg viewBox="0 0 140 84" className="w-28 sm:w-40 h-auto" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">{children}</svg>;
}

export const PLACE_ART = {
	how: <><path d="M35 40H105" /><path d="M35 40C60 40 60 65 105 65" {...HOT} /><path d="M35 40C60 40 60 15 105 15" />{box(12, 31)}{box(102, 6)}{box(102, 31)}{box(102, 56, true)}</>,
	can: <>{[0, 1, 2, 3, 4, 5].map((i) => box(12 + (i % 3) * 42, 10 + Math.floor(i / 3) * 36, i === 4, 32, 26))}</>,
	commands: <><rect x={12} y={8} width={116} height={64} /><path d="M26 28l10 8-10 8" {...HOT} /><path d="M46 45H84" /></>,
	wait: <><path d="M38 21H60C76 21 76 42 92 42M38 63H60C76 63 76 42 92 42" />{box(12, 12)}<rect x={12} y={54} width={26} height={18} strokeDasharray="4 4" fill="var(--bg)" /><rect x={92} y={28} width={34} height={28} {...HOT} strokeDasharray="6 5" fill="var(--bg)" /></>,
	list: <><path d="M12 14l8 6-8 6M12 36l8 6-8 6M12 58l8 6-8 6" {...HOT} /><path d="M34 20H122M34 42H96M34 64H110" /></>,
	model: <><path d="M12 8H70V76H12ZM12 30H70M12 53H70M76 42H94" /><path d="M88 36l7 6-7 6" /><rect x={102} y={30} width={26} height={24} {...HOT} /></>,
	file: <><path d="M40 6H84L102 24V78H40Z" /><path d="M84 6V24H102M40 34H102M40 46H102" /><path d="M41.500 47.500H100.500V76.500H41.500Z" {...HOT} /></>,
	remember: <><path d="M12 14H70M12 30H70M12 46H70M12 62H70" /><path d="M84 6H128V72H84Z" strokeDasharray="5 5" /><path d="M72 39H96M90 33l7 6-7 6" {...HOT} /></>,
	broken: <><path d="M40 6H84L102 24V78H40Z" /><path d="M40 44L56 36L68 50L82 38L102 46" {...HOT} /></>,
	code: <><path d="M44 18L16 42L44 66M96 18L124 42L96 66" /><path d="M80 12L60 72" {...HOT} /></>,
	watch: <><rect x={12} y={8} width={116} height={64} /><path d="M58 26L86 40L58 54Z" {...HOT} /></>,
	mac: <><rect x={22} y={6} width={96} height={58} /><path d="M56 64L52 76H88L84 64" /><path d="M46 36C64 36 70 22 90 22" /><path d="M46 36C64 36 70 48 90 48" {...HOT} /></>,
	questions: <><path d="M12 10H88V46H42L28 60V46H12Z" /><path d="M62 58H128V76H62Z" {...HOT} /></>,
	fast: <><path d="M12 72H128" /><path d="M24 72V58M50 72V48M76 72V34" strokeWidth={10} /><path d="M102 72V10" stroke={A} strokeWidth={10} /></>,
	status: <>{[12, 34, 56].map((y, i) => <g key={y}><rect x={12} y={y} width={14} height={14} />{i < 2 && <path d={`M15 ${y + 7}l3 4 6-8`} {...HOT} />}<path d={`M40 ${y + 7}H${120 - i * 18}`} /></g>)}</>,
	docs: <><path d="M70 18C56 8 34 8 16 14V68C34 62 56 62 70 72C84 62 106 62 124 68V14C106 8 84 8 70 18Z" /><path d="M70 18V72" {...HOT} /></>,
};

export const GROUP_ART: Record<Group, ReactNode> = {
	Create: <><path d="M38 42H90" strokeDasharray="5 5" />{box(12, 33)}{box(90, 28, true, 34, 28)}<path d="M107 35V49M100 42H114" {...HOT} /></>,
	Navigate: <><path d="M38 42H57M83 42H98" {...HOT} /><path d="M94 36l7 6-7 6" {...HOT} />{box(12, 33)}{box(57, 33)}{box(104, 33, true)}</>,
	Query: <><circle cx={60} cy={36} r={25} /><path d="M78 54L100 76" strokeWidth={4} />{box(47, 27, true)}</>,
	Mutate: <><path d="M38 42C64 42 72 17 100 17" strokeDasharray="5 5" /><path d="M38 42C64 42 72 67 100 67" {...HOT} />{box(12, 33)}{box(100, 8)}{box(100, 58, true)}</>,
	Persist: <><path d="M36 6H84L104 26V78H36Z" /><path d="M84 6V26H104" /><path d="M54 50l11 11 21-24" {...HOT} /></>,
	Version: <><path d="M14 28H126" /><path d="M40 28C56 28 54 62 70 62H84C100 62 98 28 114 28" {...HOT} />{[14, 40, 114].map((x) => <circle key={x} cx={x} cy={28} r={5} fill="var(--bg)" />)}<circle cx={77} cy={62} r={6} {...HOT} fill="var(--bg)" /></>,
	Execute: <><path d="M38 19C62 19 66 42 92 42M38 65C62 65 66 42 92 42" />{box(12, 10)}{box(12, 56)}{box(92, 28, true, 34, 28)}<path d="M102 38H116M102 46H116" {...HOT} /></>,
	Optimise: <><path d="M38 17H57M83 17H102M38 65H57M83 65H102" />{box(12, 8)}{box(57, 8)}{box(102, 8)}{box(12, 56)}{box(57, 56)}{box(102, 56, true)}</>,
	Evolve: <><path d="M12 70H128" /><path d="M16 56L44 44L70 50" /><path d="M70 50L96 24L122 14" {...HOT} /><path d="M70 10V70" strokeDasharray="4 5" /></>,
	Wait: <><path d="M38 21H60C76 21 76 42 92 42M38 63H60C76 63 76 42 92 42" />{box(12, 12)}<rect x={12} y={54} width={26} height={18} strokeDasharray="4 4" fill="var(--bg)" /><rect x={92} y={28} width={34} height={28} {...HOT} strokeDasharray="6 5" fill="var(--bg)" /></>,
	Substitute: <>{box(12, 28, false, 40, 28)}{box(88, 28, true, 40, 28)}<path d="M50 18C62 6 78 6 90 18M84 17l7 2 1-8" /><path d="M90 66C78 78 62 78 50 66M56 67l-7-2-1 8" /></>,
	Inspect: <><path d="M20 12V72" />{[12, 32, 52, 72].map((y, i) => <g key={y}><circle cx={20} cy={y} r={5} fill="var(--bg)" {...(i === 2 ? HOT : {})} /><path d={`M36 ${y}H${[104, 84, 122, 92][i]}`} {...(i === 2 ? HOT : {})} /></g>)}</>,
};

export const USE_ART = {
	sheet: <><path d="M16 12H124V72H16ZM16 32H124M16 52H124M52 12V72M88 12V72" /><rect x={88} y={52} width={36} height={20} {...HOT} /></>,
	build: <><path d="M38 42C52 42 50 20 60 20M38 42C52 42 50 64 60 64M86 20C98 20 94 42 104 42M86 64C98 64 94 42 104 42" />{box(12, 33)}{box(60, 11)}{box(60, 55)}{box(104, 33, true)}</>,
	supply: <><path d="M36 42C58 42 60 16 102 28" strokeWidth={6} /><path d="M36 42C58 42 60 70 102 56" strokeWidth={3} />{box(10, 33)}{box(102, 26, true, 28, 32)}</>,
};
