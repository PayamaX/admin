import { useState, type MouseEvent } from "react";
import { Button, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import { ConfirmDialog } from "./ConfirmDialog";
import { useNotify } from "./Notifications";

/** Asks for confirmation, then deletes. `onDeleted` runs after a successful delete and should refresh or leave the page. */
export const DeleteButton = ({
	label = "Delete",
	iconOnly = false,
	title,
	content,
	successMessage = "Element deleted",
	onDelete,
	onDeleted,
}: {
	label?: string;
	iconOnly?: boolean;
	title: string;
	content: string;
	successMessage?: string;
	onDelete: () => Promise<unknown>;
	onDeleted: () => void;
}) => {
	const [open, setOpen] = useState(false);
	const notify = useNotify();
	const [pending, setPending] = useState(false);

	const remove = async () => {
		setPending(true);
		try {
			await onDelete();
		} catch {
			notify("Could not delete", { type: "error" });
			return;
		} finally {
			setPending(false);
			setOpen(false);
		}
		notify(successMessage, { type: "info" });
		onDeleted();
	};

	const ask = (event: MouseEvent) => {
		event.stopPropagation();
		setOpen(true);
	};

	return (
		<>
			{iconOnly ? (
				<Tooltip title={label}>
					<IconButton size="small" aria-label={label} onClick={ask} sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}>
						<DeleteIcon fontSize="small" />
					</IconButton>
				</Tooltip>
			) : (
				<Button color="error" startIcon={<DeleteIcon />} onClick={ask}>
					{label}
				</Button>
			)}
			<ConfirmDialog open={open} title={title} content={content} loading={pending} destructive={label} onConfirm={() => void remove()} onClose={() => setOpen(false)} />
		</>
	);
};
