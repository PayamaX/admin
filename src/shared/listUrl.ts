import type { Filter } from "./useListState";

const filterPrefix = "filter.";
const legacyFilterParam = "filter";

const parseLegacyFilter = (text: string | null): object => {
	try {
		const value: unknown = text == null ? undefined : JSON.parse(text);
		return typeof value === "object" && value != null && !Array.isArray(value) ? value : {};
	} catch {
		return {};
	}
};

/** One `filter.<field>=<value>` parameter for each filter. */
export const toFilterParams = (filter: Filter): [string, string][] => Object.entries(filter).map(([field, value]) => [filterPrefix + field, value]);

/** Reads the `filter.<field>` parameters, and the `filter={...}` JSON of older links. The values are not validated. */
export const readFilterParams = (params: URLSearchParams): Record<string, unknown> => ({
	...parseLegacyFilter(params.get(legacyFilterParam)),
	...Object.fromEntries([...params].filter(([name]) => name.startsWith(filterPrefix)).map(([name, value]) => [name.slice(filterPrefix.length), value])),
});

export const hasLegacyFilter = (params: URLSearchParams) => params.has(legacyFilterParam);

/** Link to a list showing exactly these filters. */
export const listPath = (name: string, filter: Filter) => {
	const query = new URLSearchParams(toFilterParams(filter)).toString();
	return query === "" ? `/${name}` : `/${name}?${query}`;
};
