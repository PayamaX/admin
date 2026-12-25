import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

export const ConfirmDialog = ({
	open,
	title,
	content,
	loading = false,
	destructive,
	onConfirm,
	onClose,
}: {
	open: boolean;
	title: string;
	content: string;
	loading?: boolean;
	/** Names the confirm button after a destructive action, such as "Delete". */
	destructive?: string;
	onConfirm: () => void;
	onClose: () => void;
}) => (
	// React events bubble through portals, so a click here must not reach a clickable table row.
	<Dialog open={open} onClose={loading ? undefined : onClose} onClick={(event) => event.stopPropagation()}>
		<DialogTitle>{title}</DialogTitle>
		<DialogContent>
			<DialogContentText>{content}</DialogContentText>
		</DialogContent>
		<DialogActions sx={{ px: 3, pb: 2 }}>
			<Button onClick={onClose} disabled={loading}>
				Cancel
			</Button>
			<Button variant="contained" color={destructive ? "error" : "primary"} onClick={onConfirm} disabled={loading} autoFocus>
				{destructive ?? "Confirm"}
			</Button>
		</DialogActions>
	</Dialog>
);
