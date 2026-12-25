import { type FormEvent, useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import { type PayamakReportProtectedPortable } from "../../api/gen/pro";
import type { Selection } from "../../shared/ListPage";
import { useNotify } from "../../shared/Notifications";
import { useRefresh } from "../../shared/loading";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { DecidedDiagnosticsButtons, isDecidedDiagnostics } from "./DecidedDiagnosticsButtons";
import { PayamakReportProvider } from "./PayamakReportProvider";

export const PayamakReportBulkReviewForm = ({ selectedIds, rows, clear }: Selection<PayamakReportProtectedPortable>) => {
	const notify = useNotify();
	const refresh = useRefresh();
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

		const ids = selectedIds;
		const selectedIdSet = new Set(ids);
		const origins = [
			...new Set(
				rows
					.filter((record) => record.globalId != null && selectedIdSet.has(record.globalId))
					.map((record) => record.origin?.trim() ?? "")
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
			clear();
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
		<Stack component="form" direction="row" onSubmit={apply} sx={{ alignItems: "center", flexWrap: "wrap", gap: 1.5, mt: 1.5 }}>
			<DecidedDiagnosticsButtons value={decidedDiagnostics} disabled={pending} withUnknown onChange={setDecidedDiagnostics} />
			<TextField
				label="Rank (0.0–1.0)"
				value={rank}
				onChange={(event) => setRank(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, max: 1, step: "0.1" } }}
				disabled={pending}
				sx={{ width: 140 }}
			/>
			<TextField label="Reviewer Comment" value={reviewerComment} onChange={(event) => setReviewerComment(event.target.value)} autoComplete="off" sx={{ flex: "1 1 220px", width: "auto" }} />
			<Button type="submit" variant="contained" disabled={pending}>
				Apply to selected
			</Button>
		</Stack>
	);
};
