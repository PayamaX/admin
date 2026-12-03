import { useEffect, useMemo, useState } from "react";
import { DataTable, ListContextProvider, useList, useNotify, useRecordContext } from "react-admin";
import { Box, Typography } from "@mui/material";
import type { PayamakReportRuleProcessResultProtectedPortable } from "../../api/gen/pro";
import { PayamakReportProvider } from "./PayamakReportProvider";

export const PayamakReportRuleProcessResults = () => {
	const record = useRecordContext();
	const notify = useNotify();
	const payamakReportGlobalId = record?.globalId ?? record?.id;
	const [results, setResults] = useState<PayamakReportRuleProcessResultProtectedPortable[] | null>(null);

	useEffect(() => {
		if (payamakReportGlobalId == null) {
			return;
		}

		let cancelled = false;
		setResults(null);
		PayamakReportProvider.getRuleProcessResults(String(payamakReportGlobalId))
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
	}, [notify, payamakReportGlobalId]);

	const data = useMemo(
		() =>
			(results ?? []).map((item, index) => ({
				...item,
				id: item.globalId ?? item.identifier ?? index,
			})),
		[results],
	);

	const listContext = useList({
		data,
		isPending: results == null,
		perPage: 1000,
		sort: { field: "position", order: "ASC" },
	});

	return (
		<Box sx={{ px: 2, pb: 2 }}>
			<Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>
				Rule process results
			</Typography>
			<ListContextProvider value={listContext}>
				<DataTable
					storeKey="PayamakReports.ruleProcessResults.datatable"
					bulkActionButtons={false}
					rowClick={false}
					empty={<Typography color="text.secondary">No rule process results</Typography>}
				>
					<DataTable.NumberCol source="position" label="Position" />
					<DataTable.Col source="processorName" label="Processor" />
					<DataTable.Col source="processorVersion" label="Version" />
					<DataTable.NumberCol source="generalRank" label="General rank" />
					<DataTable.NumberCol source="userOverrideRank" label="User override rank" />
					<DataTable.Col source="processorProvidedComment" label="Comment" />
					<DataTable.Col source="globalId" label="Global ID" />
				</DataTable>
			</ListContextProvider>
		</Box>
	);
};
