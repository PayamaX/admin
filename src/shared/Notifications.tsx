import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Alert, Snackbar } from "@mui/material";

type NotificationType = "info" | "success" | "warning" | "error";
type NotifyOptions = { type?: NotificationType; action?: ReactNode; persistent?: boolean };
type Notify = (message: string, options?: NotifyOptions) => void;
type Notification = NotifyOptions & { id: number; message: string };

const NotifyContext = createContext<Notify | null>(null);

let nextId = 0;

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
	const [queue, setQueue] = useState<Notification[]>([]);
	const [closingId, setClosingId] = useState<number | null>(null);

	const notify = useCallback<Notify>((message, options) => {
		setQueue((current) => [...current, { ...options, id: nextId++, message }]);
	}, []);

	const current = queue[0];

	return (
		<NotifyContext.Provider value={notify}>
			{children}
			{current && (
				<Snackbar
					key={current.id}
					open={closingId !== current.id}
					autoHideDuration={current.persistent ? null : 4000}
					anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
					onClose={(_event, reason) => {
						if (reason !== "clickaway") {
							setClosingId(current.id);
						}
					}}
					slotProps={{ transition: { onExited: () => setQueue((items) => items.filter((item) => item.id !== current.id)) } }}
				>
					<Alert severity={current.type ?? "info"} variant="filled" action={current.action} onClose={() => setClosingId(current.id)}>
						{current.message}
					</Alert>
				</Snackbar>
			)}
		</NotifyContext.Provider>
	);
};

export const useNotify = (): Notify => {
	const notify = useContext(NotifyContext);
	if (!notify) {
		throw new Error("useNotify must be used inside NotificationProvider");
	}
	return notify;
};
