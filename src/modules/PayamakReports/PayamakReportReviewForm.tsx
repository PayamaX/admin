import { FormEvent, MouseEvent, useState } from "react";
import { useDataProvider, useNotify, useRecordContext, useRedirect, useRefresh } from "react-admin";
import { Button, Divider, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { GetProtectedPayamakReportsStateEnum, PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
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

	return (
		<PayamakReportReviewFields
			key={`${String(globalId)}:${reviewerComment}:${decidedDiagnostics}`}
			globalId={String(globalId)}
			reviewerComment={reviewerComment}
			decidedDiagnostics={decidedDiagnostics}
		/>
	);
};

const PayamakReportReviewFields = ({
	globalId,
	reviewerComment: initialReviewerComment,
	decidedDiagnostics: initialDecidedDiagnostics,
}: {
	globalId: string;
	reviewerComment: string;
	decidedDiagnostics: string;
}) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const redirect = useRedirect();
	const dataProvider = useDataProvider();
	const [reviewerComment, setReviewerComment] = useState(initialReviewerComment);
	const [decidedDiagnostics, setDecidedDiagnostics] = useState(initialDecidedDiagnostics);
	const [pending, setPending] = useState(false);

	const save = async (event: FormEvent | MouseEvent<HTMLButtonElement>, mode: "return" | "next") => {
		event.preventDefault();
		if (pending) {
			return;
		}
		if (!isDecidedDiagnostics(decidedDiagnostics)) {
			notify("Choose decided diagnostics", { type: "warning" });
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

		notify("Report updated", { type: "info" });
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
			<TextField select label="Decided Diagnostics" value={decidedDiagnostics} onChange={(event) => setDecidedDiagnostics(event.target.value)} required fullWidth>
				{diagnosticsChoices.map((choice) => (
					<MenuItem key={choice} value={choice}>
						{choice}
					</MenuItem>
				))}
			</TextField>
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
