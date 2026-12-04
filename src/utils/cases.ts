import { getCollection, type CollectionEntry } from "astro:content";

export type Team = "red" | "blue" | "purple";
export interface Case {
	entry: CollectionEntry<"posts">;
	id: string;
	no: string;
	team: Team;
	kind: string;
	level: string;
	date: string;
	tools: string[];
	url: string;
}

const pad = (n: number) => String(n).padStart(3, "0");
const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function getCases(): Promise<Case[]> {
	const posts = (await getCollection("posts", (p) => !p.data.draft)).sort(
		(a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
	);
	return posts.map((entry, i) => {
		const d = entry.data as Record<string, unknown>;
		const team = (["red", "blue"].includes(String(d.team)) ? d.team : "purple") as Team;
		const tags = (entry.data.tags ?? []) as string[];
		return {
			entry,
			id: entry.id,
			no: d.caseNo ? String(d.caseNo) : pad(i + 1),
			team,
			kind: String(d.kind || tags[0] || "CASE").toUpperCase(),
			level: String(d.level || ""),
			date: iso(entry.data.published),
			tools: ((d.tools as string[]) || []) as string[],
			url: `/posts/${entry.id}/`,
		};
	});
}
