import { FormEvent, useEffect, useState } from "react";
import { Confirm, useNotify, useRecordContext } from "react-admin";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import type { RankedOriginProtectedPortable } from "../../api/gen/pro";
import { OriginPayamakReportsLink } from "../RankedOrigins/OriginPayamakReportsLink";
import { RankedOriginProvider } from "../RankedOrigins/RankedOriginProvider";

export const OriginRankField = (_props: { label?: string; source?: string }) => {
	const record = useRecordContext();
	const notify = useNotify();
	const origin = typeof record?.origin === "string" ? record.origin : "";
	const [ranked, setRanked] = useState<RankedOriginProtectedPortable | null>(null);
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (!origin) {
			setRanked(null);
			return;
		}

		let cancelled = false;
		RankedOriginProvider.findByIdentifier(origin)
			.then((result) => {
				if (!cancelled) {
					setRanked(result);
				}
			})
			.catch(() => {
				if (!cancelled) {
					setRanked(null);
					notify("Could not load the origin rank", { type: "error" });
				}
			});

		return () => {
			cancelled = true;
		};
	}, [notify, origin]);

	const rankedOrigin = ranked?.globalId ? ranked : null;

	return (
		<Stack direction="row" spacing={1} alignItems="center">
			<OriginPayamakReportsLink newTab showRankedOriginLink />
			{rankedOrigin && rankedOrigin.rank != null && (
				<Typography component="span" color="text.secondary">
					{rankedOrigin.rank}
				</Typography>
			)}
			<Tooltip title={rankedOrigin ? "Change rank" : "Set rank"}>
				<span>
					<IconButton
						size="small"
						aria-label={rankedOrigin ? "Change rank" : "Set rank"}
						onClick={() => setOpen(true)}
						disabled={!origin}
						color={rankedOrigin ? "primary" : "default"}
					>
						<MilitaryTechIcon fontSize="small" />
					</IconButton>
				</span>
			</Tooltip>
			<RankOriginDialog
				open={open}
				origin={origin}
				ranked={rankedOrigin}
				onClose={() => setOpen(false)}
				onChanged={setRanked}
			/>
		</Stack>
	);
};

const RankOriginDialog = ({
	open,
	origin,
	ranked,
	onClose,
	onChanged,
}: {
	open: boolean;
	origin: string;
	ranked: RankedOriginProtectedPortable | null;
	onClose: () => void;
	onChanged: (ranked: RankedOriginProtectedPortable | null) => void;
}) => {
	const notify = useNotify();
	const [rank, setRank] = useState("");
	const [position, setPosition] = useState("0");
	const [comment, setComment] = useState("");
	const [pending, setPending] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);

	useEffect(() => {
		if (!open) {
			return;
		}
		setRank(ranked?.rank != null ? String(ranked.rank) : "");
		setPosition(ranked?.position != null ? String(ranked.position) : "0");
		setComment(ranked?.comment ?? "");
	}, [open, ranked]);

	const save = async (event: FormEvent) => {
		event.preventDefault();
		const rankNumber = Number(rank);
		if (!Number.isFinite(rankNumber) || rankNumber < 0 || rankNumber > 1) {
			notify("Rank must be between 0.0 and 1.0", { type: "warning" });
			return;
		}
		const positionNumber = Number(position);
		if (!Number.isInteger(positionNumber) || positionNumber < 0) {
			notify("Position must be a whole number from 0", { type: "warning" });
			return;
		}

		setPending(true);
		try {
			const saved = await RankedOriginProvider.save({
				origin,
				rank: rankNumber,
				position: positionNumber,
				comment: comment.trim() === "" ? null : comment,
				ownerGlobalId: ranked?.ownerGlobalId ?? null,
			});
			onChanged(saved);
			notify(ranked ? "Rank updated" : "Rank saved", { type: "info" });
			onClose();
		} catch {
			notify("Could not save the rank", { type: "error" });
		} finally {
			setPending(false);
		}
	};

	const remove = async () => {
		if (!ranked?.globalId) {
			return;
		}
		setPending(true);
		try {
			await RankedOriginProvider.delete({ id: ranked.globalId });
			onChanged(null);
			setConfirmDelete(false);
			notify("Removed from ranked origins", { type: "info" });
			onClose();
		} catch {
			notify("Could not remove the ranked origin", { type: "error" });
		} finally {
			setPending(false);
		}
	};

	return (
		<>
			<Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
				<DialogTitle>{ranked ? "Change rank" : "Set rank"}</DialogTitle>
				<form onSubmit={save}>
					<DialogContent>
						<Stack spacing={2} sx={{ pt: 1 }}>
							<TextField label="Origin" value={origin} disabled fullWidth />
							<TextField
								label="Rank (Between 0.0~1.0)"
								value={rank}
								onChange={(event) => setRank(event.target.value)}
								type="number"
								slotProps={{ htmlInput: { min: 0, max: 1, step: "0.1" } }}
								required
								autoFocus
								fullWidth
							/>
							<TextField
								label="Position (0...)"
								value={position}
								onChange={(event) => setPosition(event.target.value)}
								type="number"
								slotProps={{ htmlInput: { min: 0, step: 1 } }}
								required
								fullWidth
							/>
							<TextField
								label="Comment"
								value={comment}
								onChange={(event) => setComment(event.target.value)}
								fullWidth
								multiline
							/>
						</Stack>
					</DialogContent>
					<DialogActions>
						{ranked?.globalId && (
							<Button color="error" onClick={() => setConfirmDelete(true)} disabled={pending} sx={{ mr: "auto" }}>
								Remove
							</Button>
						)}
						<Button onClick={onClose} disabled={pending}>
							Cancel
						</Button>
						<Button type="submit" variant="contained" disabled={pending}>
							Save
						</Button>
					</DialogActions>
				</form>
			</Dialog>
			<Confirm
				isOpen={confirmDelete}
				title="Remove ranked origin"
				content="Remove this origin from ranked origins?"
				onConfirm={remove}
				onClose={() => setConfirmDelete(false)}
				loading={pending}
			/>
		</>
	);
};
