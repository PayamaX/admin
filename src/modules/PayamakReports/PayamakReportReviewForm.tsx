import { FormEvent, useState } from "react";
import { useNotify, useRecordContext, useRefresh } from "react-admin";
import { Button, Divider, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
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
	const [reviewerComment, setReviewerComment] = useState(initialReviewerComment);
	const [decidedDiagnostics, setDecidedDiagnostics] = useState(initialDecidedDiagnostics);
	const [pending, setPending] = useState(false);

	const save = async (event: FormEvent) => {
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
			notify("Report updated", { type: "info" });
			refresh();
		} catch {
			notify("Could not update the report", { type: "error" });
		} finally {
			setPending(false);
		}
	};

	return (
		<Stack component="form" spacing={2} onSubmit={save} sx={{ px: 2, pb: 2, maxWidth: 560 }}>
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
			<Button type="submit" variant="contained" disabled={pending} sx={{ alignSelf: "flex-start" }}>
				Save
			</Button>
		</Stack>
	);
};
