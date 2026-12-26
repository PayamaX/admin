import { type MouseEvent, useState } from "react";
import { Box, IconButton, Stack, Tooltip } from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import SnoozeIcon from "@mui/icons-material/Snooze";
import { useNavigate } from "react-router-dom";
import { GetProtectedPayamakReportsStateEnum, type PayamakReportProtectedPortable, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
import { CategoryChip } from "../../shared/CategoryChip";
import { updatedColumn } from "../../shared/DateTime";
import { DeleteButton } from "../../shared/DeleteButton";
import { SelectFilter, TextFilter } from "../../shared/Filters";
import { ListPage } from "../../shared/ListPage";
import { useNotify } from "../../shared/Notifications";
import { useRefresh } from "../../shared/loading";
import { OriginPayamakReportsLink } from "../RankedOrigins/OriginPayamakReportsLink";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { DecidedDiagnosticsButtons, decidedDiagnosticRanks, isDecidedDiagnostics } from "./DecidedDiagnosticsButtons";
import { PayamakReportBulkReviewForm } from "./PayamakReportBulkReviewForm";
import { PayamakReportProvider } from "./PayamakReportProvider";
import { TextDirection } from "./TextDirection";

type CellProps = { record: PayamakReportProtectedPortable };

const PayamakCell = ({ record }: CellProps) => {
	const payamak = record.body ?? "";
	return (
		<Box
			component="span"
			dir={TextDirection(payamak)}
			title={payamak}
			sx={{
				display: "-webkit-box",
				WebkitLineClamp: 2,
				WebkitBoxOrient: "vertical",
				overflow: "hidden",
				minWidth: 220,
				maxWidth: 480,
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

const FlagCell = ({ record }: CellProps) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	const flagged = Boolean(record.flagged);

	const toggle = async (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		if (pending) {
			return;
		}
		const { globalId } = record;
		if (globalId == null) {
			return;
		}
		setPending(true);
		try {
			await PayamakReportProvider.setFlagged(globalId, !flagged);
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

const PostponeCell = ({ record }: CellProps) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	const postponed = record.state === "POSTPONED";

	const postpone = async (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		if (pending || postponed) {
			return;
		}
		const { globalId } = record;
		if (globalId == null) {
			return;
		}
		setPending(true);
		try {
			await PayamakReportProvider.postpone(globalId);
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

const DecidedDiagnosticsCell = ({ record }: CellProps) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const [pending, setPending] = useState(false);

	const current = record.decidedDiagnostics ?? "";

	const choose = async (value: DecidedDiagnostics) => {
		if (pending || !isDecidedDiagnostics(value) || value === current) {
			return;
		}
		const { globalId } = record;
		if (globalId == null) {
			return;
		}
		const origin = record.origin?.trim() ?? "";
		const reviewerComment = record.reviewerComment?.trim() || null;
		setPending(true);
		try {
			await PayamakReportProvider.put(globalId, {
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
				const existing = await RankedOriginProvider.findByOrigin(origin);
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
			<DecidedDiagnosticsButtons value={current} disabled={pending} onChange={(value) => void choose(value)} />
		</Box>
	);
};

const stateChoices = Object.values(GetProtectedPayamakReportsStateEnum).map((state) => ({ id: state, name: state.charAt(0) + state.slice(1).toLowerCase() }));

const triStateChoices = [
	{ id: "true", name: "True" },
	{ id: "false", name: "False" },
];

export const PayamakReports = () => {
	const navigate = useNavigate();

	return (
		<ListPage
			name="PayamakReports"
			title="Payamak Reports"
			getId={(record) => record.globalId ?? ""}
			getList={PayamakReportProvider.getList}
			onDeleteMany={PayamakReportProvider.deleteMany}
			onRowClick={(record) => navigate(`/PayamakReports/${encodeURIComponent(record.globalId ?? "")}/show`)}
			getRowTitle={(record) => record.body || undefined}
			exportable
			filters={({ values, set }) => (
				<>
					<SelectFilter label="Flagged" value={values.flagged ?? ""} onChange={(value) => set("flagged", value)} choices={triStateChoices} emptyText="Any" />
					<SelectFilter label="Equal Diagnostics" value={values.equalDiagnostics ?? ""} onChange={(value) => set("equalDiagnostics", value)} choices={triStateChoices} emptyText="Any" />
					<SelectFilter label="State" value={values.state ?? ""} onChange={(value) => set("state", value)} choices={stateChoices} emptyText="Any" />
					<TextFilter label="Origin" value={values.origin ?? ""} onChange={(value) => set("origin", value)} />
					<TextFilter label="Global ID" value={values.globalId ?? ""} onChange={(value) => set("globalId", value)} />
				</>
			)}
			columns={({ onDeleted }) => [
				{ key: "body", label: "Message", render: (record) => <PayamakCell record={record} /> },
				{ key: "state", label: "State", sortBy: "state", render: (record) => <CategoryChip value={record.state} /> },
				{ key: "origin", label: "Origin", sortBy: "origin", render: (record) => <OriginPayamakReportsLink origin={record.origin} newTab showRankedOriginLink /> },
				{ key: "detectedDiagnostics", label: "Detected", sortBy: "detectedDiagnostics", render: (record) => <CategoryChip value={record.detectedDiagnostics} /> },
				{ key: "expectedDiagnostics", label: "Expected", sortBy: "expectedDiagnostics", render: (record) => <CategoryChip value={record.expectedDiagnostics} /> },
				{ key: "decidedDiagnostics", label: "Decision", sortBy: "decidedDiagnostics", render: (record) => <DecidedDiagnosticsCell record={record} /> },
				{ key: "flagged", label: "Flagged", sortBy: "flagged", render: (record) => <FlagCell record={record} /> },
				updatedColumn,
				{
					key: "actions",
					render: (record) => (
						<Stack direction="row">
							<PostponeCell record={record} />
							{record.globalId && (
								<DeleteButton
									iconOnly
									title={`Delete Payamak Report #${record.globalId}`}
									content="Are you sure you want to delete this Payamak Report?"
									onDelete={() => PayamakReportProvider.delete(record.globalId ?? "")}
									onDeleted={() => onDeleted(record.globalId ?? "")}
								/>
							)}
						</Stack>
					),
				},
			]}
			bulkForm={(selection) => <PayamakReportBulkReviewForm {...selection} />}
		/>
	);
};
