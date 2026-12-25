/** Every page as Markdown, at its own address plus `.md`: for "Copy page", and for agents. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
// ponytail: starlight-llms-txt does not export its converter. If an update moves it, the build fails here.
import { entryToSimpleMarkdown } from '../../node_modules/starlight-llms-txt/entryToSimpleMarkdown';

export const getStaticPaths = (async () => (await getCollection('docs')).map(entry => ({ params: { page: entry.id }, props: { entry } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async context => {
	const { entry } = context.props, { title, description } = entry.data;
	const page = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/${entry.id === 'index' ? '' : `${entry.id}/`}`, context.site);
	const text = (await entryToSimpleMarkdown(entry, context)).replace(/\]\((\.{0,2}\/[^)\s]*|#[^)\s]*)/g, (_, to) => `](${new URL(to, page)}`);
	return new Response(`# ${title}\n\n${description ? `> ${description}\n\n` : ''}Source: ${page}\n\n${text}\n`, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
};
