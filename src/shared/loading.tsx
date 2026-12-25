import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Loader = {
	/** Goes up with every refresh, which makes everything on screen load again. */
	version: number;
	refresh: () => void;
	/** Counts a running request. Call the returned function when it ends. */
	track: () => () => void;
};

const LoaderContext = createContext<Loader | null>(null);
const LoadingContext = createContext(false);

export const LoadingProvider = ({ children }: { children: ReactNode }) => {
	const [version, setVersion] = useState(0);
	const [running, setRunning] = useState(0);

	const refresh = useCallback(() => setVersion((current) => current + 1), []);
	const track = useCallback(() => {
		setRunning((count) => count + 1);
		return () => setRunning((count) => count - 1);
	}, []);

	// Data may have changed while the user was in another tab.
	useEffect(() => {
		const refreshWhenVisible = () => {
			if (document.visibilityState === "visible") {
				refresh();
			}
		};
		document.addEventListener("visibilitychange", refreshWhenVisible);
		return () => document.removeEventListener("visibilitychange", refreshWhenVisible);
	}, [refresh]);

	const loader = useMemo(() => ({ version, refresh, track }), [version, refresh, track]);

	return (
		<LoaderContext.Provider value={loader}>
			<LoadingContext.Provider value={running > 0}>{children}</LoadingContext.Provider>
		</LoaderContext.Provider>
	);
};

const useLoader = (): Loader => {
	const loader = useContext(LoaderContext);
	if (!loader) {
		throw new Error("Loading hooks must be used inside LoadingProvider");
	}
	return loader;
};

/** Reloads everything currently shown. */
export const useRefresh = () => useLoader().refresh;

/** Whether any request started by `useLoad` is running. */
export const useIsLoading = () => useContext(LoadingContext);

type Result<T> = { request: string; key: string; data?: T; error?: unknown };

/**
 * Loads data when the component appears, when `key` changes and on every refresh.
 * `key` must name everything `load` depends on. A failed refresh keeps the data already shown.
 */
export const useLoad = <T,>(key: string, load: () => Promise<T>, { keepPrevious = false }: { /** Keeps showing the old data while a new key loads. */ keepPrevious?: boolean } = {}) => {
	const { version, track } = useLoader();
	const [result, setResult] = useState<Result<T>>();
	const request = `${version}:${key}`;

	const latestLoad = useRef(load);
	useEffect(() => {
		latestLoad.current = load;
	});

	useEffect(() => {
		let cancelled = false;
		const finish = track();
		latestLoad
			.current()
			.then(
				(data) => {
					if (!cancelled) {
						setResult({ request, key, data });
					}
				},
				(error: unknown) => {
					if (!cancelled) {
						setResult((previous) => ({ request, key, error, data: previous?.key === key ? previous.data : undefined }));
					}
				},
			)
			.finally(finish);
		return () => {
			cancelled = true;
		};
	}, [request, key, track]);

	const isCurrent = result?.key === key;
	return {
		data: isCurrent || keepPrevious ? result?.data : undefined,
		failed: isCurrent && result.error !== undefined,
		loading: result?.request !== request,
	};
};
