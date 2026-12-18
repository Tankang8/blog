// Cloudflare Pages Function：/api/img?path=src/assets/ui/xxx.png
// 从 GitHub raw 代理图片，避免把令牌暴露给浏览器。

const PATH_RE = /^src\/assets\/ui\/[A-Za-z0-9._-]+$/;

export async function onRequestGet(context) {
	const { env, request } = context;
	const path = new URL(request.url).searchParams.get('path') || '';

	if (!PATH_RE.test(path)) {
		return new Response('Not found', { status: 404 });
	}

	const headers = env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + env.GITHUB_TOKEN } : {};
	headers['User-Agent'] = 'tankang-blog-ui';

	let upstream;
	try {
		upstream = await fetch(
			'https://raw.githubusercontent.com/Tankang8/blog/main/' + path,
			{ headers },
		);
	} catch (_) {
		return new Response('Not found', { status: 404 });
	}
	if (!upstream.ok) {
		return new Response('Not found', { status: 404 });
	}

	return new Response(upstream.body, {
		status: 200,
		headers: {
			'Content-Type':
				upstream.headers.get('Content-Type') || 'application/octet-stream',
			'Cache-Control': 'public, max-age=86400',
		},
	});
}
