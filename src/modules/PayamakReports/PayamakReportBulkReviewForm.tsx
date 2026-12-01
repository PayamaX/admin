import { FormEvent, useState } from "react";
import { useListContext, useNotify, useRefresh, useUnselectAll } from "react-admin";
import { Button, Divider, Stack, TextField, Typography } from "@mui/material";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { DecidedDiagnosticsButtons, decidedDiagnosticRanks, isDecidedDiagnostics } from "./DecidedDiagnosticsButtons";
import { PayamakReportProvider } from "./PayamakReportProvider";

export const PayamakReportBulkReviewForm = () => {
	const notify = useNotify();
	const refresh = useRefresh();
	const unselectAll = useUnselectAll("PayamakReports");
	const { selectedIds, data } = useListContext();
	const [reviewerComment, setReviewerComment] = useState("");
	const [decidedDiagnostics, setDecidedDiagnostics] = useState("");
	const [rank, setRank] = useState("");
	const [pending, setPending] = useState(false);

	const apply = async (event: FormEvent | null, diagnostics = decidedDiagnostics, rankValue = rank) => {
		event?.preventDefault();
		if (pending) {
			return;
		}
		if (selectedIds.length === 0) {
			notify("Select at least one report", { type: "warning" });
			return;
		}
		if (!isDecidedDiagnostics(diagnostics)) {
			notify("Choose decided diagnostics", { type: "warning" });
			return;
		}

		const trimmedRank = rankValue.trim();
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
		setPending(true);

		let updatedReports = 0;
		for (const globalId of ids) {
			try {
				await PayamakReportProvider.put(globalId, {
					decidedDiagnostics: diagnostics,
					reviewerComment: comment === "" ? null : comment,
				});
				updatedReports += 1;
			} catch {
				// Counted below as a report that was not updated.
			}
		}

		let updatedRanks = 0;
		let rankFailures = 0;
		if (rankNumber != null) {
			for (const origin of origins) {
				try {
					const existing = await RankedOriginProvider.findByIdentifier(origin);
					const rankedOrigin = existing?.globalId ? existing : null;
					const previousRank = rankedOrigin?.rank != null ? rankedOrigin.rank : null;
					if (previousRank === rankNumber) {
						continue;
					}
					await RankedOriginProvider.save({
						globalId: rankedOrigin?.globalId ?? null,
						origin,
						rank: rankNumber,
						position: rankedOrigin?.position ?? 0,
						comment: rankedOrigin?.comment ?? null,
						ownerGlobalId: rankedOrigin?.ownerGlobalId ?? null,
					});
					updatedRanks += 1;
				} catch {
					rankFailures += 1;
				}
			}
		}

		setPending(false);
		refresh();

		const reportFailures = ids.length - updatedReports;
		if (reportFailures === 0 && rankFailures === 0) {
			unselectAll();
			notify(updatedRanks > 0 ? `Updated ${updatedReports} reports and ${updatedRanks} ranks` : `Updated ${updatedReports} reports`, { type: "info" });
			return;
		}
		if (updatedReports === 0 && updatedRanks === 0) {
			notify("Could not update the selected reports", { type: "error" });
			return;
		}
		const rankNote = rankFailures > 0 ? `, and ${rankFailures} ranks failed` : updatedRanks > 0 ? `, and updated ${updatedRanks} ranks` : "";
		notify(`Updated ${updatedReports} of ${ids.length} reports${rankNote}`, { type: "warning" });
	};

	return (
		<Stack component="form" spacing={2} onSubmit={apply} sx={{ px: 2, pb: 2, maxWidth: 560 }}>
			<Divider />
			<Typography variant="subtitle1">Review</Typography>
			<Typography variant="body2" color="text.secondary">
				Applies to the selected reports.
			</Typography>
			<TextField label="Reviewer Comment" value={reviewerComment} onChange={(event) => setReviewerComment(event.target.value)} multiline minRows={2} autoComplete="off" fullWidth />
			<DecidedDiagnosticsButtons
				value={decidedDiagnostics}
				disabled={pending}
				onChange={(value) => {
					const nextRank = String(decidedDiagnosticRanks[value]);
					setDecidedDiagnostics(value);
					setRank(nextRank);
					if (selectedIds.length > 0) {
						void apply(null, value, nextRank);
					}
				}}
			/>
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
