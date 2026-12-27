/** The site has two parts, shown as tabs in the header. Each page gets its own part's sidebar, and
 * previous and next never lead from one part into the other. */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const isServer = (id: string) => id === 'server' || id.startsWith('server/');

export const onRequest = defineRouteMiddleware(({ locals }) => {
	const route = locals.starlightRoute, server = isServer(route.id);
	const part = route.sidebar[server ? 1 : 0];
	if (part?.type === 'group') route.sidebar = part.entries;
	for (const way of ['prev', 'next'] as const) {
		if (route.pagination[way] && route.pagination[way].href.includes('/server/') !== server) route.pagination[way] = undefined;
	}
});
