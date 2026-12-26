import { useEffect, useReducer } from "react";
import { Box, Typography } from "@mui/material";
import type { Column } from "./DataTable";

const relativeRefreshMs = 15_000;

const absoluteFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "long", hourCycle: "h23" });
const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

const relativeUnits: [unit: Intl.RelativeTimeFormatUnit, seconds: number][] = [
	["year", 365 * 24 * 60 * 60],
	["month", 30 * 24 * 60 * 60],
	["day", 24 * 60 * 60],
	["hour", 60 * 60],
	["minute", 60],
];

/** Reads the API's instant format: epoch seconds, a dot, then nanoseconds. */
export const parseInstant = (value: string | null | undefined): Date | null => {
	if (!value) {
		return null;
	}
	const date = new Date(Number(value) * 1000);
	return Number.isNaN(date.getTime()) ? null : date;
};

export const formatRelative = (date: Date, now = Date.now()) => {
	const seconds = (date.getTime() - now) / 1000;
	const [unit, size] = relativeUnits.find(([, unitSeconds]) => Math.abs(seconds) >= unitSeconds) ?? ["second", 0];
	// Under a minute reads as "now", so the text stays right between refreshes.
	return relativeFormat.format(size === 0 ? 0 : Math.trunc(seconds / size), unit);
};

/** Date and time with zone, above the time relative to now. */
export const DateTime = ({ value }: { value: string | null | undefined }) => {
	const [, refresh] = useReducer((count: number) => count + 1, 0);
	const date = parseInstant(value);
	const shown = date != null;

	useEffect(() => {
		if (!shown) {
			return;
		}
		const timer = window.setInterval(refresh, relativeRefreshMs);
		return () => window.clearInterval(timer);
	}, [shown]);

	if (!date) {
		return null;
	}
	return (
		<Box component="time" dateTime={date.toISOString()} sx={{ display: "block", whiteSpace: "nowrap" }}>
			{absoluteFormat.format(date)}
			<Typography component="span" variant="caption" color="text.secondary" sx={{ display: "block" }}>
				{formatRelative(date)}
			</Typography>
		</Box>
	);
};

export const updatedColumn: Column<{ updated?: string }> = { key: "updated", label: "Updated", sortBy: "updated", render: (record) => <DateTime value={record.updated} /> };

export const deletedColumn: Column<{ deleted?: string | null }> = { key: "deleted", label: "Deleted", sortBy: "deleted", render: (record) => <DateTime value={record.deleted} /> };
