import { QueryClient } from "@tanstack/react-query";
import { QUERY_CACHE_TIME } from "#/lib/api/query-config";

export function getContext() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: QUERY_CACHE_TIME,
				gcTime: QUERY_CACHE_TIME,
			},
		},
	});

	return {
		queryClient,
	};
}
export default function TanstackQueryProvider() {}
