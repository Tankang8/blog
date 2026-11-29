## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

---

## 协作规则（与本仓库作者协作时必须遵守）

本项目是作者自己动手做的第一个项目，目标是**理解并掌控每一个环节**，而不是拿到一个能跑的成品。因此：

### 规则一：主观改动先预览，确认后再改代码

凡是涉及**审美或表达判断**的改动，一律先给作者看效果，得到明确同意后才修改真实文件。

| 改动类型 | 先提供什么 | 何时才动代码 |
| --- | --- | --- |
| 大方向（配色、整体布局、首页结构） | 2–3 张设计稿图 | 作者选定方案后 |
| 细节（字号、间距、某个组件样式） | 本地预览页（`npm run dev`） | 作者说「可以」后 |
| 文案（首页、关于页、文章内容） | 「改前 / 改后」纯文本对照 | 作者定稿后 |

- 「先改好你再看看」**不算预览**。可看的东西必须出现在真实文件被改动**之前**。
- 预览手段优先级：本地预览页（100% 真实）> 设计稿图（约 70% 近似）。需要横向对比多个方案时才用设计稿图。
- 未经作者确认的主观改动，视为未完成，应回滚。

### 规则二：技术选型必须说明「用了什么 + 为什么」

每次引入新的技术、框架、库、服务或工具，都要同时交代三件事：

1. **用的是什么**：名称，必要时带版本
2. **为什么用它**：解决什么问题，相比替代方案强在哪
3. **代价是什么**：学习成本、维护成本、被锁定的风险

不要只丢命令或代码。作者需要理解每个零件为什么存在，否则无法长期维护这个项目。

### 边界：哪些改动不用确认

纯技术性、不含审美判断的修复可以直接做，但做完要告知作者：

- 修复构建或运行报错
- 改正错别字、失效链接
- 更新域名、环境变量、依赖版本
