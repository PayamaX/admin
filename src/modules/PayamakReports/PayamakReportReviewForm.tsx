import { FormEvent, MouseEvent, useEffect, useState } from "react";
import { useDataProvider, useNotify, useRecordContext, useRedirect, useRefresh } from "react-admin";
import { Button, Divider, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { GetProtectedPayamakReportsStateEnum, PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics, type RankedOriginProtectedPortable } from "../../api/gen/pro";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";
import { PayamakReportProvider } from "./PayamakReportProvider";

const diagnosticsChoices = Object.values(PayamakReportPutProtectedInputDecidedDiagnosticsEnum);

const isDecidedDiagnostics = (value: string): value is DecidedDiagnostics => diagnosticsChoices.some((choice) => choice === value);

export const PayamakReportReviewForm = () => {
	const record = useRecordContext();
	if (record == null) {
		return null;
	}

	const globalId = record?.globalId
	if (globalId == null) {
		return null;
	}

	const reviewerComment = typeof record.reviewerComment === "string" ? record.reviewerComment : "";
	const decidedDiagnostics = typeof record.decidedDiagnostics === "string" && isDecidedDiagnostics(record.decidedDiagnostics) ? record.decidedDiagnostics : "";
	const origin = typeof record.origin === "string" ? record.origin : "";

	return (
		<PayamakReportReviewFields
			key={`${String(globalId)}:${reviewerComment}:${decidedDiagnostics}:${origin}`}
			globalId={String(globalId)}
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
	const redirect = useRedirect();
	const dataProvider = useDataProvider();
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
		RankedOriginProvider.findByIdentifier(origin)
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
				redirect("list", "PayamakReports");
				return;
			}

			const { data } = await dataProvider.getList("PayamakReports", {
				pagination: { page: 1, perPage: 1 },
				filter: { state: GetProtectedPayamakReportsStateEnum.Pending },
			});
			const nextId = data[0]?.id;
			if (nextId == null) {
				notify("No pending reports left", { type: "info" });
				redirect("list", "PayamakReports");
				return;
			}
			if (String(nextId) === globalId) {
				refresh();
				return;
			}
			redirect("show", "PayamakReports", nextId);
		} catch {
			notify("Saved, but could not open the next pending report", { type: "warning" });
			redirect("list", "PayamakReports");
		} finally {
			setPending(false);
		}
	};

	return (
		<Stack component="form" spacing={2} onSubmit={(event) => save(event, "return")} sx={{ px: 2, pb: 2, maxWidth: 560 }}>
			<Divider />
			<Typography variant="subtitle1">Review</Typography>
			<TextField label="Reviewer Comment" value={reviewerComment} onChange={(event) => setReviewerComment(event.target.value)} multiline minRows={2} autoComplete="off" fullWidth />
			<FormControl fullWidth required>
				<InputLabel id="payamak-report-decided-diagnostics">Decided Diagnostics</InputLabel>
				<Select
					labelId="payamak-report-decided-diagnostics"
					label="Decided Diagnostics"
					value={decidedDiagnostics}
					onChange={(event) => setDecidedDiagnostics(event.target.value)}
				>
					{diagnosticsChoices.map((choice) => (
						<MenuItem key={choice} value={choice}>
							{choice}
						</MenuItem>
					))}
				</Select>
			</FormControl>
			<TextField
				label="Rank (Between 0.0~1.0)"
				value={rank}
				onChange={(event) => setRank(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, max: 1, step: "0.1" } }}
				disabled={pending || !origin || !rankReady}
				fullWidth
			/>
			<Stack direction="row" spacing={1}>
				<Button type="submit" variant="contained" disabled={pending}>
					Save and return
				</Button>
				<Button type="button" variant="outlined" disabled={pending} onClick={(event) => save(event, "next")}>
					Save & next
				</Button>
			</Stack>
		</Stack>
	);
};
