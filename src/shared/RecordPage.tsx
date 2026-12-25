import { useEffect, type ReactNode } from "react";
import { Box, Card, Skeleton, Typography, type SxProps, type Theme } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useLoad } from "./loading";
import { useNotify } from "./Notifications";
import { PageHeader } from "./PageHeader";

/** Loads the record named by the `:id` route parameter. Goes back to the list when that fails. */
export const RecordPage = <T,>({
	name,
	title,
	getOne,
	actions,
	children,
}: {
	name: string;
	title: string;
	getOne: (id: string) => Promise<T>;
	actions?: (id: string) => ReactNode;
	children: (record: T) => ReactNode;
}) => {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const notify = useNotify();

	const { data, failed } = useLoad(id, () => getOne(id));
	const unavailable = failed && data === undefined;

	useEffect(() => {
		if (unavailable) {
			notify("Could not load the element", { type: "error" });
			navigate(`/${name}`, { replace: true });
		}
	}, [unavailable, name, navigate, notify]);

	return (
		<>
			<PageHeader title={title} detail={id} backTo={`/${name}`}>
				{actions?.(id)}
			</PageHeader>
			{data === undefined ? <Skeleton variant="rounded" height={280} /> : children(data)}
		</>
	);
};

export const Section = ({ title, children, sx }: { title?: string; children: ReactNode; sx?: SxProps<Theme> }) => (
	<Card component="section" sx={sx}>
		<Box sx={{ p: 2.5 }}>
			{title && (
				<Typography variant="h2" sx={{ mb: 2 }}>
					{title}
				</Typography>
			)}
			{children}
		</Box>
	</Card>
);

export const FieldList = ({ children }: { children: ReactNode }) => (
	<Box component="dl" sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))", gap: 2.5, m: 0 }}>
		{children}
	</Box>
);

export const Field = ({ label, wide = false, children }: { label: string; wide?: boolean; children?: ReactNode }) => (
	<Box sx={{ gridColumn: wide ? "1 / -1" : undefined, minWidth: 0 }}>
		<Typography variant="body2" color="text.secondary" component="dt">
			{label}
		</Typography>
		<Typography variant="body2" component="dd" sx={{ m: 0, mt: 0.25, overflowWrap: "anywhere" }}>
			{children == null || children === "" ? "–" : children}
		</Typography>
	</Box>
);
