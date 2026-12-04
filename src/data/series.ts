export interface SeriesInfo {
	slug: string;
	title: string;
	description: string;
	/** 排序，数字小的在前 */
	order: number;
}

export const SERIES: SeriesInfo[] = [
	{
		slug: 'how-this-site-was-built',
		title: '这个网站是怎么搭建起来的',
		description: '从一句模糊的想法到上线，记录这个站点的每个技术决定。',
		order: 1,
	},
];

/** 按 slug 查系列，查不到返回 undefined */
export function getSeries(slug: string | undefined): SeriesInfo | undefined {
	if (!slug) return undefined;
	return SERIES.find((s) => s.slug === slug);
}
