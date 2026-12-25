import { useCallback, useSyncExternalStore } from "react";

const none: string[] = [];

// Selections survive a visit to another page, but not a reload or opening the list from the menu.
const selections = new Map<string, string[]>();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const setSelection = (name: string, ids: string[]) => {
	selections.set(name, ids);
	listeners.forEach((listener) => listener());
};

export const clearSelection = (name: string) => setSelection(name, none);

/** Ids of the selected rows of the named list. */
export const useSelection = (name: string) => {
	const selectedIds = useSyncExternalStore(subscribe, () => selections.get(name) ?? none);
	const select = useCallback((ids: string[]) => setSelection(name, ids), [name]);
	return [selectedIds, select] as const;
};
