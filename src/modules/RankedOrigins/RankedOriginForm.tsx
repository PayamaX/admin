import { useState, type FormEvent, type ReactNode } from "react";
import { Button, Stack, TextField } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import type { RankedOriginProtectedPortable } from "../../api/gen/pro";
import { useNotify } from "../../shared/Notifications";
import { RankedOriginProvider } from "./RankedOriginProvider";

export const RankedOriginForm = ({
	record,
	successMessage,
	onSaved,
	actions,
}: {
	/** The ranked origin being edited. Leave out to create one. */
	record?: RankedOriginProtectedPortable;
	successMessage: string;
	/** Runs after a successful save and should leave the page. */
	onSaved: (saved: RankedOriginProtectedPortable) => void;
	actions?: ReactNode;
}) => {
	const notify = useNotify();
	const [origin, setOrigin] = useState(record?.origin ?? "");
	const [rank, setRank] = useState(record?.rank != null ? String(record.rank) : "");
	const [position, setPosition] = useState(record?.position != null ? String(record.position) : "0");
	const [comment, setComment] = useState(record?.comment ?? "");

	const [pending, setPending] = useState(false);

	const save = async (event: FormEvent) => {
		event.preventDefault();
		if (pending) {
			return;
		}
		setPending(true);
		let saved: RankedOriginProtectedPortable;
		try {
			saved = await RankedOriginProvider.save({
				origin: origin.trim(),
				rank: Number(rank),
				position: Number(position),
				comment: comment.trim() === "" ? null : comment,
				ownerGlobalId: record?.ownerGlobalId ?? null,
			});
		} catch {
			notify("Could not save the ranked origin", { type: "error" });
			return;
		} finally {
			setPending(false);
		}
		notify(successMessage, { type: "info" });
		onSaved(saved);
	};

	// The browser checks the required fields and number ranges before the form is submitted.
	return (
		<Stack component="form" spacing={2.5} onSubmit={save}>
			<TextField label="Origin (Full Number or Title)" value={origin} onChange={(event) => setOrigin(event.target.value)} autoComplete="off" required />
			<TextField
				label="Rank (Between 0.0~1.0)"
				value={rank}
				onChange={(event) => setRank(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, max: 1, step: "any" } }}
				autoComplete="off"
				required
			/>
			<TextField
				label="Position (0...)"
				value={position}
				onChange={(event) => setPosition(event.target.value)}
				type="number"
				slotProps={{ htmlInput: { min: 0, step: 1 } }}
				autoComplete="off"
				required
			/>
			<TextField label="Comment" value={comment} onChange={(event) => setComment(event.target.value)} autoComplete="off" />
			<Stack direction="row" sx={{ justifyContent: "space-between" }}>
				<Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={pending}>
					Save
				</Button>
				{actions}
			</Stack>
		</Stack>
	);
};
