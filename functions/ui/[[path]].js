// Cloudflare Pages Function：/ui 下的所有路径（含 /ui/<slug>/）
// 都返回静态外壳 /ui/，由页面里的脚本按 location.pathname 决定渲染列表还是详情。
//
// 说明：Cloudflare 的 _redirects 规则不会作用在 Functions 处理的请求上，
// 所以这里用 Function 自己取一次静态资源，替代 _redirects 的 200 回退。

export async function onRequest(context) {
	const url = new URL(context.request.url);
	const shell = new URL('/ui/', url.origin);
	return context.env.ASSETS.fetch(shell);
}
