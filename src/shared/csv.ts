const escapeCell = (value: unknown) => {
	const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
	return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (rows: object[]) => {
	const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
	return [keys, ...rows.map((row) => Object.values({ ...Object.fromEntries(keys.map((key) => [key, undefined])), ...row }))]
		.map((cells) => cells.map(escapeCell).join(","))
		.join("\n");
};

export const downloadCsv = (csv: string, name: string) => {
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = `${name}.csv`;
	document.body.append(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
