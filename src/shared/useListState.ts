import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { readStorage, writeStorage } from "./storage";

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

const parseJson = (text: string | null): unknown => {
	try {
		return text == null ? undefined : JSON.parse(text);
	} catch {
		return undefined;
	}
};

/** Builds the state from untrusted input: the address bar or localStorage. */
const readState = (source: Record<string, unknown>, defaultSort: Sort): ListState => ({
	page: readPositive(source.page, 1),
	perPage: readPositive(source.perPage, 10),
	sort: typeof source.sort === "string" && source.sort !== "" ? { field: source.sort, order: source.order === "DESC" ? "DESC" : "ASC" } : defaultSort,
	filter: readFilter(source.filter),
});

const toRecord = ({ page, perPage, sort, filter }: ListState) => ({ page, perPage, sort: sort.field, order: sort.order, filter });

const paramNames = ["page", "perPage", "sort", "order", "filter"];

/** Page, sort and filters of a list, kept in the URL and remembered for the next visit. */
export const useListState = (name: string, defaultSort: Sort) => {
	const [searchParams, setSearchParams] = useSearchParams();
	const storageKey = `list.${name}`;
	const { field, order } = defaultSort;

	const state = useMemo(() => {
		const fallback: Sort = { field, order };
		if (paramNames.some((param) => searchParams.has(param))) {
			return readState({ ...Object.fromEntries(searchParams), filter: parseJson(searchParams.get("filter")) }, fallback);
		}
		const stored = readStorage(storageKey);
		return readState(isObject(stored) ? stored : {}, fallback);
	}, [searchParams, storageKey, field, order]);

	// Always holds the newest state, so two updates in quick succession do not undo each other.
	const latest = useRef(state);
	useEffect(() => {
		latest.current = state;
		writeStorage(storageKey, toRecord(state));
	}, [state, storageKey]);

	const update = useCallback(
		(patch: Partial<ListState>) => {
			const next = { ...latest.current, ...patch };
			latest.current = next;
			const { page, perPage, sort, order: nextOrder, filter } = toRecord(next);
			setSearchParams({ page: String(page), perPage: String(perPage), sort, order: nextOrder, filter: JSON.stringify(filter) });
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
