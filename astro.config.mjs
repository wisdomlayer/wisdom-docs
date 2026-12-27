// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';

/** Keeps short inline code and each `--flag` on one line: browsers break after a space or a hyphen. Copied text is unchanged. */
const flagsStayWhole = {
	name: 'flags-stay-whole',
	/** @param {any} options */
	hooks: { 'astro:config:setup': ({ config }) => config.markdown.processor.options.hastPlugins.push({
		name: 'flags-stay-whole',
		element: { filter: ['code'], /** @param {any} node */ visit(node) {
			const text = node.children.length === 1 && node.children[0].type === 'text' ? node.children[0].value : '';
			const whole = text.length <= 24;
			if (!text || text.includes('\n') || !(whole ? /[ -]/ : /--[a-z]/).test(text)) return;
			return { ...node, children: (whole ? [text] : text.split(/(--[a-z][a-z-]*)/)).filter(Boolean).map(/** @param {string} value */ value => whole || value.startsWith('--')
				? { type: 'element', tagName: 'span', properties: { class: 'flag' }, children: [{ type: 'text', value }] }
				: { type: 'text', value }) };
		} },
	}) },
};

// GitHub Pages: https://wisdomlayer.github.io/wisdom-docs/
export default defineConfig({
	site: 'https://wisdomlayer.github.io',
	base: '/wisdom-docs',
	// Astro's dev toolbar pops up over the page while previewing; the docs don't need it.
	devToolbar: { enabled: false },
	// The team pages' old addresses, before they had their own section. A redirect needs the base in its target.
	redirects: {
		'/guides/share-with-your-team': '/wisdom-docs/team/set-up/',
		'/guides/team-dashboard': '/wisdom-docs/team/team-dashboard/',
		// Its limits now stand on the pages they belong to.
		'/help/limitations': '/wisdom-docs/concepts/what-gets-recorded/',
		// Wisdom Server's pages, from when it was Wisdom Enterprise.
		'/enterprise': '/wisdom-docs/server/',
		'/enterprise/how-it-works': '/wisdom-docs/server/how-it-works/',
		'/enterprise/set-up-the-server': '/wisdom-docs/server/set-up-the-server/',
		'/enterprise/github-sign-in': '/wisdom-docs/server/github-sign-in/',
		'/enterprise/connect-repositories': '/wisdom-docs/server/connect-repositories/',
		'/enterprise/ci': '/wisdom-docs/server/ci/',
		'/enterprise/review-a-pull-request': '/wisdom-docs/server/review-a-pull-request/',
		'/enterprise/decisions': '/wisdom-docs/server/decisions/',
		'/enterprise/sessions': '/wisdom-docs/server/sessions/',
		'/enterprise/handoffs': '/wisdom-docs/server/handoffs/',
		'/enterprise/search': '/wisdom-docs/server/search/',
		'/enterprise/people-and-access': '/wisdom-docs/server/people-and-access/',
		'/enterprise/security': '/wisdom-docs/server/security/',
		'/enterprise/backups-and-updates': '/wisdom-docs/server/backups-and-updates/',
		'/enterprise/commands': '/wisdom-docs/server/commands/',
		'/enterprise/move-from-open-source': '/wisdom-docs/server/move-from-git/',
	},
	integrations: [
		flagsStayWhole,
		starlight({
			title: 'Wisdom',
			description: 'The intent behind every change your coding agent makes, readable by you and by any agent.',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				replacesTitle: true,
			},
			favicon: '/favicon.svg',
			customCss: ['./src/styles/theme.css'],
			components: {
				PageTitle: './src/components/PageTitle.astro',
				Sidebar: './src/components/Sidebar.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
			routeMiddleware: './src/routeData.ts',
			// /llms.txt, /llms-full.txt and /llms-small.txt: these docs as plain text for coding agents.
			plugins: [
				starlightLlmsTxt({
					projectName: 'Wisdom',
					// A picture has a light and a dark copy (Shot.astro): name it once. Nor are heading links text.
					customSelectors: { all: ['.light\\:sl-hidden', '.sl-anchor-link', '.drawing'] },
					description: 'Wisdom records Claude Code, Codex and Pi sessions on your own machine, links each commit to the steps that made it, and lets people and agents read them: in the terminal, in the browser, through a skill, and in team mode through your own git remote.',
					details: [
						'- Install: `npm install -g @wisdomlayer/wisdom` (Node.js 24 or newer; before 0.7.0 the package was `@oqura/wisdom`). Then run `wisdom connect` in a project and start the agent as usual.',
						"- Recordings stay in the project's `.wisdom/` folder, unredacted. Nothing is uploaded and no model summarizes them.",
						'- To read a recorded session, run `wisdom glance` to list sessions and `wisdom open <position> --capture <session>` to read one turn in full.',
						'- To find the turns where something was done or said, across sessions, run `wisdom glance --search "words"` (0.7.0 and newer).',
						'- To find which recorded step made each part of a git commit, run `wisdom glance --commit <commit>` (0.6.0 and newer).',
						'- In the browser, `wisdom view` prints two local pages: Usage, which starts from sessions, and Commits, which starts from git. Both update live.',
						'- Any page as Markdown: its address without the last slash, plus `.md`.',
						"- Team mode (opt-in, per repository) sends each commit's record and sessions to your own git remote on `git push`; `wisdom team fetch` brings teammates' sessions, and `wisdom commits deploy` sets up the team dashboard.",
					].join('\n'),
				}),
			],
			head: [
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true } },
				{ tag: 'link', attrs: { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap' } },
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/wisdomlayer/wisdom' },
				{ icon: 'npm', label: 'npm', href: 'https://www.npmjs.com/package/@wisdomlayer/wisdom' },
			],
			editLink: { baseUrl: 'https://github.com/wisdomlayer/wisdom-docs/edit/main/' },
			lastUpdated: true,
			expressiveCode: {
				// Muted, near-monochrome highlighting; terminal windows only where a page asks for one.
				themes: ['github-dark-default', 'github-light-default'],
				defaultProps: { frame: 'code' },
				styleOverrides: {
					borderRadius: 'var(--wisdom-radius)',
					borderColor: 'var(--sl-color-gray-5)',
					codeBackground: 'var(--wisdom-code)',
					codeFontFamily: 'var(--sl-font-mono)',
					uiFontFamily: 'var(--sl-font)',
					frames: { terminalBackground: 'var(--wisdom-code)', terminalTitlebarBackground: 'var(--wisdom-code)' },
				},
			},
			// Two parts, each a tab in the header (src/routeData.ts): Wisdom first, then Wisdom Server.
			sidebar: [
				{ label: 'Wisdom', items: [
					{ label: 'Getting started', items: [{ autogenerate: { directory: 'getting-started' } }] },
					{ label: 'Record and read', items: [
						'guides/record-sessions',
						'guides/find-out-why',
						'guides/read-a-session',
						'guides/search-sessions',
						'guides/read-a-commit',
						'guides/commit-guides',
						'guides/agents-read-sessions',
					] },
					{ label: 'In your browser', items: [
						'guides/dashboard',
						'guides/commits',
						'team/team-dashboard',
					] },
					{ label: 'Carry on and share', items: [
						'guides/resume-a-session',
						'guides/hand-off-work',
						'guides/share-a-session',
						'guides/clone-a-session',
						'guides/export-a-session',
					] },
					{ label: 'Team', items: [
						'team/set-up',
						'team/how-sharing-works',
						'team/ci',
						'team/manage',
					] },
					{ label: 'Concepts', items: [{ autogenerate: { directory: 'concepts' } }] },
					{ label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
					{ label: 'Help', items: [
						'guides/keep-it-healthy',
						'guides/delete-sessions',
						'help/troubleshooting',
						'help/upgrade-notes',
					] },
				] },
				{ label: 'Wisdom Server', items: [
					{ label: 'Start here', items: [
						'server',
						'server/how-it-works',
						'server/move-from-git',
					] },
					{ label: 'Set up', items: [
						'server/set-up-the-server',
						'server/github-sign-in',
						'server/connect-repositories',
						'server/ci',
					] },
					{ label: 'Work together', items: [
						'server/review-a-pull-request',
						'server/decisions',
						'server/sessions',
						'server/handoffs',
						'server/search',
					] },
					{ label: 'Run it', items: [
						'server/people-and-access',
						'server/security',
						'server/backups-and-updates',
					] },
					{ label: 'Reference', items: ['server/commands'] },
				] },
			],
		}),
	],
});
