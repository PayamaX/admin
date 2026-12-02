import { ComponentProps, MouseEvent, useState } from "react";
import { DataTable, DataTableBody, DataTableRow, DeleteButton, List, Pagination, SelectInput, TextInput, useNotify, useRecordContext, useRefresh } from "react-admin";
import { Box, IconButton, Tooltip } from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import SnoozeIcon from "@mui/icons-material/Snooze";
import { GetProtectedPayamakReportsStateEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
import { BulkDeleteButtonX } from "../../shared/BulkDeleteButtonX";
import { DecidedDiagnosticsButtons, decidedDiagnosticRanks, isDecidedDiagnostics } from "./DecidedDiagnosticsButtons";
import { PayamakReportBulkReviewForm } from "./PayamakReportBulkReviewForm";
import { PayamakReportProvider } from "./PayamakReportProvider";
import { OriginPayamakReportsLink } from "../RankedOrigins/OriginPayamakReportsLink";
import { TextDirection } from "./TextDirection";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";

const payamakText = (body: unknown) => (typeof body === "string" ? body : "");

const PayamakReportRow = (props: ComponentProps<typeof DataTableRow>) => {
	const record = useRecordContext();
	const payamak = payamakText(record?.body);
	return <DataTableRow {...props} title={payamak === "" ? undefined : payamak} />;
};

const PayamakReportTableBody = (props: ComponentProps<typeof DataTableBody>) => <DataTableBody {...props} row={PayamakReportRow} />;

const PayamakCell = () => {
	const record = useRecordContext();
	const payamak = payamakText(record?.body);
	const direction = TextDirection(payamak);
	return (
		<Box
			component="span"
			dir={direction}
			title={payamak}
			sx={{
				display: "-webkit-box",
				WebkitLineClamp: 2,
				WebkitBoxOrient: "vertical",
				overflow: "hidden",
				maxWidth: 420,
				fontWeight: 500,
				whiteSpace: "normal",
				textAlign: "start",
				unicodeBidi: "isolate",
			}}
		>
			{payamak}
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

const DecidedDiagnosticsCell = () => {
	const record = useRecordContext();
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	if (!record) {
		return null;
	}

	const current = typeof record.decidedDiagnostics === "string" && isDecidedDiagnostics(record.decidedDiagnostics) ? record.decidedDiagnostics : "";

	const choose = async (value: DecidedDiagnostics) => {
		if (pending || !isDecidedDiagnostics(value) || value === current) {
			return;
		}
		const globalId = record.globalId ?? record.id;
		if (globalId == null) {
			return;
		}
		const origin = typeof record.origin === "string" ? record.origin.trim() : "";
		const reviewerComment = typeof record.reviewerComment === "string" && record.reviewerComment.trim() !== "" ? record.reviewerComment.trim() : null;
		setPending(true);
		try {
			await PayamakReportProvider.put(String(globalId), {
				decidedDiagnostics: value,
				reviewerComment,
			});
		} catch {
			notify("Could not update the report", { type: "error" });
			setPending(false);
			return;
		}

		if (origin !== "") {
			try {
				const rankNumber = decidedDiagnosticRanks[value];
				const existing = await RankedOriginProvider.findByIdentifier(origin);
				const rankedOrigin = existing?.globalId ? existing : null;
				const previousRank = rankedOrigin?.rank != null ? rankedOrigin.rank : null;
				if (previousRank !== rankNumber) {
					await RankedOriginProvider.save({
						origin,
						rank: rankNumber,
						position: rankedOrigin?.position ?? 0,
						comment: rankedOrigin?.comment ?? null,
						ownerGlobalId: rankedOrigin?.ownerGlobalId ?? null,
					});
				}
			} catch {
				notify("Report saved, but could not update the rank", { type: "error" });
				refresh();
				setPending(false);
				return;
			}
		}

		refresh();
		setPending(false);
	};

	return (
		<Box onClick={(event) => event.stopPropagation()}>
			<DecidedDiagnosticsButtons value={current} disabled={pending} showLabel={false} size="small" fullWidth={false} onChange={(value) => void choose(value)} />
		</Box>
	);
};

const stateChoices = Object.values(GetProtectedPayamakReportsStateEnum).map((state) => ({
	id: state,
	name: state,
}));

const triStateChoices = [
	{ id: "true", name: "True" },
	{ id: "false", name: "False" },
];

const PayamakReportFilters = [
	<SelectInput key="flagged" source="flagged" label="Flagged" choices={triStateChoices} emptyText="Null" alwaysOn />,
	<SelectInput key="equalDiagnostics" source="equalDiagnostics" label="Equal Diagnostics" choices={triStateChoices} emptyText="Null" alwaysOn />,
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
	<List filters={PayamakReportFilters} pagination={<PayamakReportListFooter />}>
		<DataTable body={PayamakReportTableBody} bulkActionButtons={<BulkDeleteButtonX api={PayamakReportProvider} />}>
			<DataTable.Col source="body" label="Payamak" disableSort>
				<PayamakCell />
			</DataTable.Col>
			<DataTable.Col source="state" label="State" />
			<DataTable.Col source="origin" label="Origin">
				<OriginPayamakReportsLink newTab showRankedOriginLink />
			</DataTable.Col>
			<DataTable.Col source="detectedDiagnostics" label="Detected Diagnostics" />
			<DataTable.Col source="expectedDiagnostics" label="Expected Diagnostics" />
			<DataTable.Col source="decidedDiagnostics" label="Decided Diagnostics">
				<DecidedDiagnosticsCell />
			</DataTable.Col>
			<DataTable.Col source="flagged" label="Flagged">
				<FlagCell />
			</DataTable.Col>
			<DataTable.Col label="Postpone" disableSort>
				<PostponeCell />
			</DataTable.Col>
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
		</DataTable>
	</List>
);
