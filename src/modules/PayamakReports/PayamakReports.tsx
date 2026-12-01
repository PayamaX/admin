import { ComponentProps, MouseEvent, useState } from "react";
import { DataTable, DataTableBody, DataTableRow, DeleteButton, List, Pagination, required, SelectInput, TextInput, useNotify, useRecordContext, useRefresh } from "react-admin";
import { Box, IconButton, Tooltip } from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import SnoozeIcon from "@mui/icons-material/Snooze";
import { GetProtectedPayamakReportsStateEnum } from "../../api/gen/pro";
import { BulkDeleteButtonX } from "../../shared/BulkDeleteButtonX";
import { PayamakReportBulkReviewForm } from "./PayamakReportBulkReviewForm";
import { PayamakReportProvider } from "./PayamakReportProvider";

const smsText = (record: { body?: unknown } | undefined) => (typeof record?.body === "string" ? record.body : "");

const PayamakReportRow = (props: ComponentProps<typeof DataTableRow>) => {
	const record = useRecordContext();
	const sms = smsText(record);
	return <DataTableRow {...props} title={sms === "" ? undefined : sms} />;
};

const PayamakReportTableBody = (props: ComponentProps<typeof DataTableBody>) => <DataTableBody {...props} row={PayamakReportRow} />;

const SmsCell = () => {
	const record = useRecordContext();
	const sms = smsText(record);
	return (
		<Box
			component="span"
			title={sms}
			sx={{
				display: "-webkit-box",
				WebkitLineClamp: 2,
				WebkitBoxOrient: "vertical",
				overflow: "hidden",
				maxWidth: 420,
				fontWeight: 500,
				whiteSpace: "normal",
			}}
		>
			{sms}
		</Box>
	);
};

const FlagCell = () => {
	const record = useRecordContext();
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	if (!record) {
		return null;
	}

	const flagged = Boolean(record.flagged);

	const toggle = async (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		if (pending) {
			return;
		}
		const globalId = record.globalId ?? record.id;
		if (globalId == null) {
			return;
		}
		setPending(true);
		try {
			await PayamakReportProvider.setFlagged(String(globalId), !flagged);
			refresh();
		} catch {
			notify("Could not update the flag", { type: "error" });
		} finally {
			setPending(false);
		}
	};

	const Icon = flagged ? FlagIcon : FlagOutlinedIcon;

	return (
		<Tooltip title={flagged ? "Unflag" : "Flag"}>
			<span>
				<IconButton
					size="small"
					aria-label={flagged ? "Unflag report" : "Flag report"}
					aria-pressed={flagged}
					onClick={toggle}
					disabled={pending}
					sx={{ color: flagged ? "error.main" : "text.secondary" }}
				>
					<Icon fontSize="small" />
				</IconButton>
			</span>
		</Tooltip>
	);
};

const PostponeCell = () => {
	const record = useRecordContext();
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	if (!record) {
		return null;
	}

	const postponed = record.state === "POSTPONED";

	const postpone = async (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		if (pending || postponed) {
			return;
		}
		const globalId = record.globalId ?? record.id;
		if (globalId == null) {
			return;
		}
		setPending(true);
		try {
			await PayamakReportProvider.postpone(String(globalId));
			refresh();
		} catch {
			notify("Could not postpone the report", { type: "error" });
		} finally {
			setPending(false);
		}
	};

	return (
		<Tooltip title={postponed ? "Postponed" : "Postpone"}>
			<span>
				<IconButton
					size="small"
					aria-label={postponed ? "Postponed" : "Postpone report"}
					onClick={postpone}
					disabled={pending || postponed}
					sx={{
						color: postponed ? "warning.main" : "text.secondary",
						"&.Mui-disabled": {
							color: postponed ? "warning.main" : undefined,
						},
					}}
				>
					<SnoozeIcon fontSize="small" />
				</IconButton>
			</span>
		</Tooltip>
	);
};

const stateChoices = Object.values(GetProtectedPayamakReportsStateEnum).map((state) => ({
	id: state,
	name: state,
}));

const flaggedChoices = [
	{ id: "all", name: "All" },
	{ id: "flagged", name: "Only Flagged" },
];

const PayamakReportFilters = [
	<SelectInput key="onlyFlagged" source="onlyFlagged" label="Flagged" choices={flaggedChoices} validate={required()} alwaysOn />,
	<SelectInput key="state" source="state" label="State" choices={stateChoices} alwaysOn />,
	<TextInput key="origin" source="origin" label="Origin" alwaysOn />,
	<TextInput key="globalId" source="globalId" label="Global ID" alwaysOn />,
];

const PayamakReportListFooter = () => (
	<>
		<Pagination />
		<PayamakReportBulkReviewForm />
	</>
);

export const PayamakReports = () => (
	<List filters={PayamakReportFilters} filterDefaultValues={{ onlyFlagged: "all" }} pagination={<PayamakReportListFooter />}>
		<DataTable body={PayamakReportTableBody} bulkActionButtons={<BulkDeleteButtonX api={PayamakReportProvider} />}>
			<DataTable.Col source="body" label="SMS" disableSort>
				<SmsCell />
			</DataTable.Col>
			<DataTable.Col source="globalId" abbr="GID" label="Global ID" />
			<DataTable.Col source="state" label="State" />
			<DataTable.Col source="origin" label="Origin" />
			<DataTable.Col source="flagged" label="Flagged">
				<FlagCell />
			</DataTable.Col>
			<DataTable.Col label="Postpone" disableSort>
				<PostponeCell />
			</DataTable.Col>
			<DataTable.Col source="detectedDiagnostics" label="Detected Diagnostics" />
			<DataTable.Col source="expectedDiagnostics" label="Expected Diagnostics" />
			<DataTable.Col source="decidedDiagnostics" label="Decided Diagnostics" />
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
		</DataTable>
	</List>
);
