import { FormEvent, useState } from "react";
import { useListContext, useNotify, useRefresh, useUnselectAll } from "react-admin";
import { Button, Divider, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { PayamakReportProvider } from "./PayamakReportProvider";

const diagnosticsChoices = Object.values(PayamakReportPutProtectedInputDecidedDiagnosticsEnum);

const isDecidedDiagnostics = (value: string): value is DecidedDiagnostics => diagnosticsChoices.some((choice) => choice === value);

export const PayamakReportBulkReviewForm = () => {
	const notify = useNotify();
	const refresh = useRefresh();
	const unselectAll = useUnselectAll("PayamakReports");
	const { selectedIds, data } = useListContext();
	const [reviewerComment, setReviewerComment] = useState("");
	const [decidedDiagnostics, setDecidedDiagnostics] = useState("");
	const [rank, setRank] = useState("");
	const [pending, setPending] = useState(false);

	const apply = async (event: FormEvent) => {
		event.preventDefault();
		if (pending) {
			return;
		}
		if (selectedIds.length === 0) {
			notify("Select at least one report", { type: "warning" });
			return;
		}
		if (!isDecidedDiagnostics(decidedDiagnostics)) {
			notify("Choose decided diagnostics", { type: "warning" });
			return;
		}

		const trimmedRank = rank.trim();
		let rankNumber: number | null = null;
		if (trimmedRank !== "") {
			rankNumber = Number(trimmedRank);
			if (!Number.isFinite(rankNumber) || rankNumber < 0 || rankNumber > 1) {
				notify("Rank must be between 0.0 and 1.0", { type: "warning" });
				return;
			}
		}

		const ids = selectedIds.map(String);
		const selectedIdSet = new Set(ids);
		const origins = [
			...new Set(
				(data ?? [])
					.filter((record) => selectedIdSet.has(String(record.id)))
					.map((record) => (typeof record.origin === "string" ? record.origin.trim() : ""))
					.filter((origin) => origin !== ""),
			),
		];
		const comment = reviewerComment.trim();
		const rankItems = rankNumber == null ? [] : origins.map((origin) => ({ origin, rank: rankNumber, position: 0, comment: comment }));
		setPending(true);

		let reportsUpdated = false;
		let ranksUpdated = false;
		try {
			await PayamakReportProvider.putMany({
				globalIds: ids,
				decidedDiagnostics,
				reviewerComment: comment === "" ? null : comment,
			});
			reportsUpdated = true;
		} catch {
			reportsUpdated = false;
		}

		if (rankItems.length > 0) {
			try {
				await RankedOriginProvider.saveMany(rankItems);
				ranksUpdated = true;
			} catch {
				ranksUpdated = false;
			}
		}

		setPending(false);
		if (reportsUpdated || ranksUpdated) {
			refresh();
		}
		if (reportsUpdated && (rankItems.length === 0 || ranksUpdated)) {
			unselectAll();
			notify(ranksUpdated ? `Updated ${ids.length} reports and ${rankItems.length} ranks` : `Updated ${ids.length} reports`, { type: "info" });
			return;
		}
		if (reportsUpdated) {
			notify("Reports saved, but could not update the ranks", { type: "error" });
			return;
		}
		if (ranksUpdated) {
			notify("Ranks updated, but could not update the reports", { type: "error" });
			return;
		}
		notify("Could not update the selected reports", { type: "error" });
	};

	return (
		<Stack component="form" spacing={2} onSubmit={apply} sx={{ px: 2, pb: 2, maxWidth: 560 }}>
			<Divider />
			<Typography variant="subtitle1">Review</Typography>
			<Typography variant="body2" color="text.secondary">
				Applies to the selected reports.
			</Typography>
			<TextField label="Reviewer Comment" value={reviewerComment} onChange={(event) => setReviewerComment(event.target.value)} multiline minRows={2} autoComplete="off" fullWidth />
			<TextField select label="Decided Diagnostics" value={decidedDiagnostics} onChange={(event) => setDecidedDiagnostics(event.target.value)} required fullWidth>
				{diagnosticsChoices.map((choice) => (
					<MenuItem key={choice} value={choice}>
						{choice}
					</MenuItem>
				))}
			</TextField>
			<TextField
				label="Rank (Between 0.0~1.0)"
				value={rank}
				onChange={(event) => setRank(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, max: 1, step: "0.1" } }}
				disabled={pending}
				fullWidth
			/>
			<Button type="submit" variant="contained" disabled={pending || selectedIds.length === 0} sx={{ alignSelf: "flex-start" }}>
				Apply to selected
			</Button>
		</Stack>
	);
};
