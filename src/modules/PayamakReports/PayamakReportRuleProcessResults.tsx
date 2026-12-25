import { useEffect, useMemo, useState } from "react";
import { Typography } from "@mui/material";
import type { PayamakReportRuleProcessResultProtectedPortable as RuleProcessResult } from "../../api/gen/pro";
import { DataTable, formatNumber, type Column } from "../../shared/DataTable";
import { useNotify } from "../../shared/Notifications";
import { Section } from "../../shared/RecordPage";
import type { Sort } from "../../shared/useListState";
import { PayamakReportProvider } from "./PayamakReportProvider";

const columns: Column<RuleProcessResult>[] = [
	{ key: "position", label: "Position", sortBy: "position", numeric: true, render: (record) => formatNumber(record.position) },
	{ key: "processorName", label: "Processor", sortBy: "processorName", render: (record) => record.processorName },
	{ key: "processorVersion", label: "Version", sortBy: "processorVersion", render: (record) => record.processorVersion },
	{ key: "generalRank", label: "General rank", sortBy: "generalRank", numeric: true, render: (record) => formatNumber(record.generalRank) },
	{ key: "userOverrideRank", label: "User override rank", sortBy: "userOverrideRank", numeric: true, render: (record) => formatNumber(record.userOverrideRank) },
	{ key: "processorProvidedComment", label: "Comment", sortBy: "processorProvidedComment", render: (record) => record.processorProvidedComment },
	{ key: "globalId", label: "Global ID", sortBy: "globalId", render: (record) => record.globalId },
];

const compare = (a: unknown, b: unknown) => {
	if (a == null || b == null) {
		return a == null ? (b == null ? 0 : -1) : 1;
	}
	return typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
};

export const PayamakReportRuleProcessResults = ({ globalId }: { globalId: string }) => {
	const notify = useNotify();
	const [results, setResults] = useState<RuleProcessResult[] | null>(null);
	const [sort, setSort] = useState<Sort>({ field: "position", order: "ASC" });

	useEffect(() => {
		if (globalId === "") {
			return;
		}

		let cancelled = false;
		setResults(null);
		PayamakReportProvider.getRuleProcessResults(globalId)
			.then((items) => {
				if (!cancelled) {
					setResults(items);
				}
			})
			.catch(() => {
				if (!cancelled) {
					setResults([]);
					notify("Could not load rule process results", { type: "error" });
				}
			});

		return () => {
			cancelled = true;
		};
	}, [notify, globalId]);

	const rows = useMemo(() => {
		const read = (item: RuleProcessResult) => (item as Record<string, unknown>)[sort.field];
		const direction = sort.order === "DESC" ? -1 : 1;
		return [...(results ?? [])].sort((a, b) => direction * compare(read(a), read(b)));
	}, [results, sort]);

	return (
		<Section title="Rule process results">
			{results != null && rows.length === 0 ? (
				<Typography color="text.secondary">No rule process results</Typography>
			) : (
				<DataTable
					columns={columns}
					rows={rows}
					getId={(record) => record.globalId ?? String(record.identifier ?? rows.indexOf(record))}
					sort={sort}
					onSort={setSort}
					loading={results == null}
				/>
			)}
		</Section>
	);
};
