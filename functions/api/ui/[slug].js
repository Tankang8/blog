// Cloudflare Pages Function：/api/ui/<slug>
// 详情（GET）与删除（DELETE），数据存放在 D1 的 ui_components 表。

const CREATE_TABLE_SQL = `CREATE TABLE IF NOT EXISTS ui_components (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  pub_date TEXT NOT NULL,
  source_url TEXT,
  cover TEXT,
  created_at INTEGER NOT NULL
)`;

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

export async function onRequestGet(context) {
	const { env, params } = context;
	await env.DB.prepare(CREATE_TABLE_SQL).run();

	const row = await env.DB.prepare(
		'SELECT slug, title, description, pub_date, source_url, cover FROM ui_components WHERE slug = ?',
	)
		.bind(params.slug)
		.first();

	if (!row) return json({ error: 'not_found' }, 404);
	return json({ item: toItem(row) });
}

export async function onRequestDelete(context) {
	const { env, request, params } = context;

	if (!env.ADMIN_TOKEN) {
		return json({ error: 'server_misconfigured' }, 500);
	}
	if (request.headers.get('X-Admin-Token') !== env.ADMIN_TOKEN) {
		return json({ error: 'unauthorized' }, 401);
	}

	await env.DB.prepare(CREATE_TABLE_SQL).run();

	const row = await env.DB.prepare(
		'SELECT cover FROM ui_components WHERE slug = ?',
	)
		.bind(params.slug)
		.first();

	if (!row) return json({ error: 'not_found' }, 404);

	await env.DB.prepare('DELETE FROM ui_components WHERE slug = ?')
		.bind(params.slug)
		.run();

	// 尽力删除 GitHub 上的图片：拿 sha 再删，失败一律忽略，不影响成功返回
	const cover = row.cover;
	if (cover && env.GITHUB_TOKEN) {
		try {
			const url = `https://api.github.com/repos/Tankang8/blog/contents/${cover}`;
			const headers = {
				Authorization: `Bearer ${env.GITHUB_TOKEN}`,
				Accept: 'application/vnd.github+json',
				'Content-Type': 'application/json',
				'X-GitHub-Api-Version': '2022-11-28',
				'User-Agent': 'tankang-blog-ui',
			};

			const infoRes = await fetch(url, { headers });
			if (infoRes.ok) {
				const info = await infoRes.json();
				if (info && info.sha) {
					await fetch(url, {
						method: 'DELETE',
						headers,
						body: JSON.stringify({
							message: `chore(ui): 删除 ${params.slug} 的截图`,
							sha: info.sha,
							branch: 'main',
						}),
					});
				}
			}
		} catch (_) {
			// 图片清理失败不影响 D1 删除结果
		}
	}

	return json({ ok: true });
}
