/** Reads JSON from localStorage. Returns undefined when it is missing, unreadable or malformed. */
export const readStorage = (key: string): unknown => {
	try {
		const text = window.localStorage.getItem(key);
		return text == null ? undefined : JSON.parse(text);
	} catch {
		return undefined;
	}
};

export const writeStorage = (key: string, value: unknown) => {
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage can be full or blocked. The preference is then just not remembered.
	}
};
