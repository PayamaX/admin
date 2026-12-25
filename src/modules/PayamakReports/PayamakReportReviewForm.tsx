import { type FormEvent, type MouseEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Stack, TextField } from "@mui/material";
import { GetProtectedPayamakReportsStateEnum, type PayamakReportProtectedPortable, type RankedOriginProtectedPortable } from "../../api/gen/pro";
import { useNotify } from "../../shared/Notifications";
import { useRefresh } from "../../shared/loading";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { DecidedDiagnosticsButtons, isDecidedDiagnostics } from "./DecidedDiagnosticsButtons";
import { PayamakReportProvider } from "./PayamakReportProvider";

export const PayamakReportReviewForm = ({ record }: { record: PayamakReportProtectedPortable }) => {
	const { globalId } = record;
	if (globalId == null) {
		return null;
	}

	const reviewerComment = record.reviewerComment ?? "";
	const decidedDiagnostics = record.decidedDiagnostics ?? "";
	const origin = record.origin ?? "";

	return (
		<PayamakReportReviewFields
			key={`${globalId}:${reviewerComment}:${decidedDiagnostics}:${origin}`}
			globalId={globalId}
			origin={origin}
			reviewerComment={reviewerComment}
			decidedDiagnostics={decidedDiagnostics}
		/>
	);
};

const PayamakReportReviewFields = ({
	globalId,
	origin,
	reviewerComment: initialReviewerComment,
	decidedDiagnostics: initialDecidedDiagnostics,
}: {
	globalId: string;
	origin: string;
	reviewerComment: string;
	decidedDiagnostics: string;
}) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const navigate = useNavigate();
	const [reviewerComment, setReviewerComment] = useState(initialReviewerComment);
	const [decidedDiagnostics, setDecidedDiagnostics] = useState(initialDecidedDiagnostics);
	const [rank, setRank] = useState("");
	const [previousRank, setPreviousRank] = useState<number | null>(null);
	const [rankedOrigin, setRankedOrigin] = useState<RankedOriginProtectedPortable | null>(null);
	const [rankReady, setRankReady] = useState(origin === "");
	const [pending, setPending] = useState(false);

	useEffect(() => {
		if (!origin) {
			setRankedOrigin(null);
			setPreviousRank(null);
			setRank("");
			setRankReady(true);
			return;
		}

		let cancelled = false;
		setRankReady(false);
		RankedOriginProvider.findByOrigin(origin)
			.then((result) => {
				if (cancelled) {
					return;
				}
				const existing = result?.globalId ? result : null;
				setRankedOrigin(existing);
				setPreviousRank(existing?.rank != null ? existing.rank : null);
				setRank(existing?.rank != null ? String(existing.rank) : "");
				setRankReady(true);
			})
			.catch(() => {
				if (cancelled) {
					return;
				}
				setRankedOrigin(null);
				setPreviousRank(null);
				setRank("");
				setRankReady(false);
				notify("Could not load the origin rank", { type: "error" });
			});

		return () => {
			cancelled = true;
		};
	}, [notify, origin]);

	const save = async (event: FormEvent | MouseEvent<HTMLButtonElement>, mode: "return" | "next") => {
		event.preventDefault();
		if (pending) {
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
		const shouldSaveRank = rankNumber != null && rankNumber !== previousRank;
		if (shouldSaveRank && !origin) {
			notify("This report has no origin to rank", { type: "warning" });
			return;
		}

		const comment = reviewerComment.trim();
		setPending(true);
		try {
			await PayamakReportProvider.put(globalId, {
				decidedDiagnostics,
				reviewerComment: comment === "" ? null : comment,
			});
		} catch {
			notify("Could not update the report", { type: "error" });
			setPending(false);
			return;
		}

		if (shouldSaveRank && rankNumber != null) {
			try {
				await RankedOriginProvider.save({
					origin,
					rank: rankNumber,
					position: rankedOrigin?.position ?? 0,
					comment: rankedOrigin?.comment ?? null,
					ownerGlobalId: rankedOrigin?.ownerGlobalId ?? null,
				});
				setPreviousRank(rankNumber);
			} catch {
				notify("Report saved, but could not update the rank", { type: "error" });
				setPending(false);
				return;
			}
		}

		notify(shouldSaveRank ? "Report and rank updated" : "Report updated", { type: "info" });
		try {
			if (mode === "return") {
				navigate("/PayamakReports");
				return;
			}

			const { data } = await PayamakReportProvider.getList({
				pagination: { page: 1, perPage: 1 },
				filter: { state: GetProtectedPayamakReportsStateEnum.Pending },
			});
			const nextId = data[0]?.globalId;
			if (nextId == null) {
				notify("No pending reports left", { type: "info" });
				navigate("/PayamakReports");
				return;
			}
			if (nextId === globalId) {
				refresh();
				return;
			}
			navigate(`/PayamakReports/${encodeURIComponent(nextId)}/show`);
		} catch {
			notify("Saved, but could not open the next pending report", { type: "warning" });
			navigate("/PayamakReports");
		} finally {
			setPending(false);
		}
	};

	return (
		<Stack component="form" spacing={2} onSubmit={(event) => save(event, "return")}>
			<DecidedDiagnosticsButtons value={decidedDiagnostics} disabled={pending} withUnknown fullWidth onChange={setDecidedDiagnostics} />
			<TextField label="Reviewer Comment" value={reviewerComment} onChange={(event) => setReviewerComment(event.target.value)} multiline minRows={3} autoComplete="off" />
			<TextField
				label="Origin rank (0.0–1.0)"
				value={rank}
				onChange={(event) => setRank(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, max: 1, step: "0.1" } }}
				disabled={pending || !origin || !rankReady}
			/>
			<Stack direction="row" spacing={1}>
				<Button type="button" variant="contained" disabled={pending} onClick={(event) => save(event, "next")} sx={{ flex: 1 }}>
					Save & next
				</Button>
				<Button type="submit" variant="outlined" disabled={pending} sx={{ flex: 1 }}>
					Save and return
				</Button>
			</Stack>
		</Stack>
	);
};
