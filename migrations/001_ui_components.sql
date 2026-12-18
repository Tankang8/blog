CREATE TABLE IF NOT EXISTS ui_components (
	slug TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	description TEXT NOT NULL,
	pub_date TEXT NOT NULL,
	source_url TEXT,
	cover TEXT,
	created_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO ui_components (slug, title, description, pub_date, source_url, cover, created_at) VALUES
	('accordion-gallery', 'Accordion Gallery', '面板在悬停或聚焦时展开，显示视差图像和说明文字。', '2026-12-14', 'https://www.reactbits.dev/components/accordion-gallery#', 'src/assets/ui/accordion-gallery.png', 1765699200000),
	('animated-list', 'Animated List', '滚动列表，其行会弹出，带有滑动选择和方向键。', '2026-12-18', 'https://www.reactbits.dev/components/animated-list', 'src/assets/ui/animated-list.png', 1766044800000),
	('animated-list-2', 'Animated List', '滚动列表，其行会弹出，带有滑动选择和方向键', '2026-12-18', 'https://www.reactbits.dev/components/animated-list', 'src/assets/ui/animated-list-2.png', 1766044860000),
	('depth-carousel', 'Depth Carousel', 'React 深度旋转木马组件，用 3D 透视让卡片立体环绕排列，拖拽时旋转切换', '2026-12-15', 'https://www.reactbits.dev/components/depth-carousel', 'src/assets/ui/depth-carousel.png', 1765785600000),
	('magic-bento', 'Magic Bento', '一个便当格子，由特色卡片组成，配有实时插图、跟随光标移动的边缘光和点击动作。', '2026-12-18', 'https://www.reactbits.dev/components/magic-bento', 'src/assets/ui/magic-bento.png', 1766040000000);
