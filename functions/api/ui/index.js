// Cloudflare Pages Function：/api/ui/
// 列表（GET）与添加（POST），数据存放在 D1 的 ui_components 表。

const CREATE_TABLE_SQL = `CREATE TABLE IF NOT EXISTS ui_components (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  pub_date TEXT NOT NULL,
  source_url TEXT,
  cover TEXT,
  created_at INTEGER NOT NULL
)`;

const SELECT_FIELDS =
	'SELECT slug, title, description, pub_date, source_url, cover FROM ui_components';

function json(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}

function toItem(row) {
	return {
		slug: row.slug,
		title: row.title,
		description: row.description,
		pubDate: row.pub_date,
		sourceUrl: row.source_url,
		cover: row.cover,
	};
}

function sanitize(raw) {
	return raw
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '-')
		.replace(/^-+|-+$/g, '');
}

// slug 生成：优先 URL 最后一段路径，其次 title 的 ASCII 部分，最后用时间戳兜底
function makeBaseSlug(sourceUrl, title) {
	if (sourceUrl) {
		try {
			const segments = new URL(sourceUrl).pathname.split('/').filter(Boolean);
			const last = segments[segments.length - 1] || '';
			const fromUrl = sanitize(last);
			if (fromUrl) return fromUrl;
		} catch (_) {
			// 非法 URL，退回用标题生成
		}
	}
	const fromTitle = sanitize(title.replace(/[^\x00-\x7F]/g, ''));
	if (fromTitle) return fromTitle;
	return `ui-${Date.now().toString(36)}`;
}

async function ensureTable(env) {
	await env.DB.prepare(CREATE_TABLE_SQL).run();
}

export async function onRequestGet(context) {
	const { env } = context;
	await ensureTable(env);

	const result = await env.DB.prepare(
		`${SELECT_FIELDS} ORDER BY pub_date DESC, created_at DESC`,
	).all();

	return json({ items: (result.results || []).map(toItem) });
}

export async function onRequestPost(context) {
	const { env, request } = context;

	if (!env.ADMIN_TOKEN) {
		return json({ error: 'server_misconfigured' }, 500);
	}
	if (request.headers.get('X-Admin-Token') !== env.ADMIN_TOKEN) {
		return json({ error: 'unauthorized' }, 401);
	}

	let body;
	try {
		body = await request.json();
	} catch (_) {
		return json({ error: 'invalid_body' }, 400);
	}

	const title = body && body.title;
	const description = body && body.description;
	const pubDate = body && body.pubDate;
	const sourceUrl = (body && body.sourceUrl) || null;

	if (
		typeof title !== 'string' ||
		!title.trim() ||
		typeof description !== 'string' ||
		!description.trim() ||
		typeof pubDate !== 'string' ||
		!pubDate.trim()
	) {
		return json({ error: 'invalid_body' }, 400);
	}

	await ensureTable(env);

	// 生成 slug，最多重试 30 次（-2、-3 …）
	const MAX_SLUG = 50;
	const base = makeBaseSlug(sourceUrl, title).slice(0, MAX_SLUG);
	let slug = base;
	for (let i = 2; i <= 31; i++) {
		const taken = await env.DB.prepare(
			'SELECT 1 FROM ui_components WHERE slug = ?',
		)
			.bind(slug)
			.first();
		if (!taken) break;
		const suffix = `-${i}`;
		slug = base.slice(0, MAX_SLUG - suffix.length) + suffix;
	}

	// 有图片时先上传到 GitHub，拿到实际文件名作为 cover
	let cover = null;
	const image = body && body.image;
	if (image && typeof image === 'object' && typeof image.base64 === 'string' && image.base64) {
		const ext =
			typeof image.ext === 'string' && /^[a-z0-9]{1,5}$/.test(image.ext)
				? image.ext
				: 'png';

		let uploadedName = null;
		for (let i = 0; i < 5; i++) {
			const name = i === 0 ? `${slug}.${ext}` : `${slug}-${i + 1}.${ext}`;
			const res = await fetch(
				`https://api.github.com/repos/Tankang8/blog/contents/src/assets/ui/${name}`,
				{
					method: 'PUT',
					headers: {
						Authorization: `Bearer ${env.GITHUB_TOKEN}`,
						Accept: 'application/vnd.github+json',
						'Content-Type': 'application/json',
						'X-GitHub-Api-Version': '2022-11-28',
					},
					body: JSON.stringify({
						message: `feat(ui): 添加 ${title}`,
						content: image.base64,
						branch: 'main',
					}),
				},
			);
			if (res.status === 422) continue;
			if (!res.ok) {
				const detail = await res.text().catch(() => '');
				return json(
					{
						error: 'github_failed',
						githubStatus: res.status,
						hasToken: Boolean(env.GITHUB_TOKEN),
						detail: detail.slice(0, 300),
					},
					502,
				);
			}
			uploadedName = name;
			break;
		}
		if (!uploadedName) return json({ error: 'github_failed' }, 502);
		cover = `src/assets/ui/${uploadedName}`;
	}

	const cleanTitle = title.trim();
	const cleanDescription = description.trim();
	const cleanPubDate = pubDate.trim();

	await env.DB.prepare(
		'INSERT INTO ui_components (slug, title, description, pub_date, source_url, cover, created_at) VALUES (?,?,?,?,?,?,?)',
	)
		.bind(slug, cleanTitle, cleanDescription, cleanPubDate, sourceUrl, cover, Date.now())
		.run();

	return json(
		{
			item: {
				slug,
				title: cleanTitle,
				description: cleanDescription,
				pubDate: cleanPubDate,
				sourceUrl,
				cover,
			},
		},
		201,
	);
}
