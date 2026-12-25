import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { hasLegacyFilter, readFilterParams, toFilterParams } from "./listUrl";

export type Sort = { field: string; order: "ASC" | "DESC" };
export type Filter = Record<string, string>;
export type ListState = { page: number; perPage: number; sort: Sort; filter: Filter };
export type ListParams = { pagination: { page: number; perPage: number }; sort?: Sort; filter: Filter };
export type ListResult<T> = { data: T[]; total: number };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value != null && !Array.isArray(value);

const readPositive = (value: unknown, fallback: number) => {
	const number = Number(value);
	return Number.isInteger(number) && number > 0 ? number : fallback;
};

const readFilter = (value: unknown): Filter =>
	isObject(value)
		? Object.fromEntries(
				Object.entries(value)
					.filter(([, item]) => (typeof item === "string" && item !== "") || typeof item === "boolean")
					.map(([key, item]) => [key, String(item)]),
			)
		: {};

/** Builds the state from the untrusted input of the address bar. */
const readState = (source: Record<string, unknown>, defaultSort: Sort): ListState => ({
	page: readPositive(source.page, 1),
	perPage: readPositive(source.perPage, 10),
	sort: typeof source.sort === "string" && source.sort !== "" ? { field: source.sort, order: source.order === "DESC" ? "DESC" : "ASC" } : defaultSort,
	filter: readFilter(source.filter),
});

const toSearchParams = ({ page, perPage, sort, filter }: ListState) =>
	new URLSearchParams([["page", String(page)], ["perPage", String(perPage)], ["sort", sort.field], ["order", sort.order], ...toFilterParams(filter)]);

/** Page, sort and filters of a list, kept only in the URL. A URL without parameters shows the default list. */
export const useListState = (defaultSort: Sort) => {
	const [searchParams, setSearchParams] = useSearchParams();
	const { field, order } = defaultSort;

	const state = useMemo(() => {
		return readState({ ...Object.fromEntries(searchParams), filter: readFilterParams(searchParams) }, { field, order });
	}, [searchParams, field, order]);

	// Always holds the newest state, so two updates in quick succession do not undo each other.
	const latest = useRef(state);
	useEffect(() => {
		latest.current = state;
	}, [state]);

	// Rewrite the filters of an older link to the current format.
	useEffect(() => {
		if (hasLegacyFilter(searchParams)) {
			setSearchParams(toSearchParams(state), { replace: true });
		}
	}, [searchParams, setSearchParams, state]);

	const update = useCallback(
		(patch: Partial<ListState>) => {
			const next = { ...latest.current, ...patch };
			latest.current = next;
			setSearchParams(toSearchParams(next));
		},
		[setSearchParams],
	);

	const setFilter = useCallback(
		(key: string, value: string) => {
			const filter = { ...latest.current.filter };
			if (value === "") {
				delete filter[key];
			} else {
				filter[key] = value;
			}
			update({ filter, page: 1 });
		},
		[update],
	);

	return { state, update, setFilter };
};
