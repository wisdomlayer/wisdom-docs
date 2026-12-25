/** The site has two parts, shown as tabs in the header. Each page gets its own part's sidebar, and
 * previous and next never lead from one part into the other. */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const isEnterprise = (id: string) => id === 'enterprise' || id.startsWith('enterprise/');

export const onRequest = defineRouteMiddleware(({ locals }) => {
	const route = locals.starlightRoute, enterprise = isEnterprise(route.id);
	const part = route.sidebar[enterprise ? 1 : 0];
	if (part?.type === 'group') route.sidebar = part.entries;
	for (const way of ['prev', 'next'] as const) {
		if (route.pagination[way] && route.pagination[way].href.includes('/enterprise/') !== enterprise) route.pagination[way] = undefined;
	}
});
