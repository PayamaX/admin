import { useEffect, useState, type ReactNode } from "react";
import { Alert, Box, Button, Card, IconButton, Pagination, Paper, Stack, TablePagination, Tooltip, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/FileDownloadOutlined";
import InboxIcon from "@mui/icons-material/InboxOutlined";
import { downloadCsv, toCsv } from "./csv";
import { DataTable, formatNumber, type Column } from "./DataTable";
import { DeleteButton } from "./DeleteButton";
import { useLoad, useRefresh } from "./loading";
import { useNotify } from "./Notifications";
import { PageHeader } from "./PageHeader";
import { useListState, type ListParams, type ListResult, type Sort } from "./useListState";

const exportLimit = 1000;
const selectAllLimit = 250;
const perPageOptions = [5, 10, 25, 50];

// Selections survive a visit to another page, but not a reload.
const savedSelections = new Map<string, string[]>();

const PageActions = ({ count, page, rowsPerPage, onPageChange }: { count: number; page: number; rowsPerPage: number; onPageChange: (event: null, page: number) => void }) => (
	<Pagination size="small" shape="rounded" count={Math.max(1, Math.ceil(count / rowsPerPage))} page={page + 1} onChange={(_event, next) => onPageChange(null, next - 1)} sx={{ ml: 2, flexShrink: 0 }} />
);

type FilterControls = { values: Record<string, string>; set: (key: string, value: string) => void };
export type Selection<T> = { selectedIds: string[]; rows: T[]; clear: () => void };

export const ListPage = <T extends object>({
	name,
	title,
	columns,
	getId,
	getList,
	defaultSort = { field: "id", order: "ASC" },
	filters,
	actions,
	exportable = false,
	onDeleteMany,
	onRowClick,
	getRowTitle,
	bulkForm,
}: {
	/** Resource name. Used for the remembered list settings and the export file. */
	name: string;
	title: string;
	columns: Column<T>[] | ((helpers: { onDeleted: (id: string) => void }) => Column<T>[]);
	getId: (row: T) => string;
	getList: (params: ListParams) => Promise<ListResult<T>>;
	defaultSort?: Sort;
	filters?: (controls: FilterControls) => ReactNode;
	actions?: ReactNode;
	exportable?: boolean;
	/** Turns on row selection with a bulk remove button. */
	onDeleteMany?: (ids: string[]) => Promise<unknown>;
	onRowClick?: (row: T) => void;
	getRowTitle?: (row: T) => string | undefined;
	/** Shown together with the selection. */
	bulkForm?: (selection: Selection<T>) => ReactNode;
}) => {
	const notify = useNotify();
	const refresh = useRefresh();
	const { state, update, setFilter } = useListState(name, defaultSort);
	const [selectedIds, setSelectedIds] = useState<string[]>(() => savedSelections.get(name) ?? []);
	const { page, perPage, sort, filter } = state;

	const { data, failed, loading } = useLoad(JSON.stringify(state), () => getList({ pagination: { page, perPage }, sort, filter }), { keepPrevious: true });
	const rows = data?.data ?? [];
	const total = data?.total ?? 0;
	const pageCount = Math.max(1, Math.ceil(total / perPage));

	const select = (ids: string[]) => {
		savedSelections.set(name, ids);
		setSelectedIds(ids);
	};

	// Deleting the last rows of the last page leaves a page that no longer exists.
	useEffect(() => {
		if (data && !loading && page > pageCount) {
			update({ page: pageCount });
		}
	}, [data, loading, page, pageCount, update]);

	const exportRows = async () => {
		try {
			const result = await getList({ pagination: { page: 1, perPage: exportLimit }, sort, filter });
			downloadCsv(toCsv(result.data.map((row) => ({ ...row, id: getId(row) }))), name);
		} catch {
			notify("Could not export the list", { type: "error" });
		}
	};

	const selectAll = async () => {
		try {
			const result = await getList({ pagination: { page: 1, perPage: selectAllLimit }, sort, filter });
			select([...new Set([...selectedIds, ...result.data.map(getId)])]);
			if (result.total > selectAllLimit) {
				notify(`Only the first ${selectAllLimit} elements were selected`, { type: "warning" });
			}
		} catch {
			notify("Could not select all elements", { type: "error" });
		}
	};

	const afterDelete = (ids: string[]) => {
		select(selectedIds.filter((id) => !ids.includes(id)));
		refresh();
	};

	const shownColumns = typeof columns === "function" ? columns({ onDeleted: (id) => afterDelete([id]) }) : columns;
	const count = selectedIds.length;

	const filtered = Object.keys(filter).length > 0;

	return (
		<>
			<PageHeader title={title} detail={data && `${formatNumber(total)} ${filtered ? "matching" : "in total"}`}>
				{exportable && (
					<Button startIcon={<DownloadIcon />} disabled={total === 0} onClick={() => void exportRows()}>
						Export
					</Button>
				)}
				{actions}
			</PageHeader>
			{filters && (
				<Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
					{filters({ values: filter, set: setFilter })}
					{filtered && <Button onClick={() => update({ filter: {}, page: 1 })}>Clear filters</Button>}
				</Stack>
			)}
			<Card>
				{failed && (
					<Alert
						severity="error"
						sx={{ borderRadius: 0 }}
						action={
							<Button color="inherit" size="small" onClick={refresh}>
								Retry
							</Button>
						}
					>
						Could not load the list
					</Alert>
				)}
				<DataTable
					columns={shownColumns}
					rows={rows}
					getId={getId}
					sort={sort}
					onSort={(next) => update({ sort: next, page: 1 })}
					selectedIds={selectedIds}
					onSelect={onDeleteMany && select}
					onRowClick={onRowClick}
					getRowTitle={getRowTitle}
					loading={!data && !failed}
				/>
				{data && rows.length === 0 && (
					<Stack spacing={1} sx={{ alignItems: "center", py: 7, color: "text.secondary" }}>
						<InboxIcon fontSize="large" />
						<Typography>{filtered ? `No ${title} found using the current filters.` : `No ${title} found`}</Typography>
					</Stack>
				)}
				<TablePagination
					component="div"
					count={total}
					page={Math.min(page, pageCount) - 1}
					rowsPerPage={perPage}
					rowsPerPageOptions={[...new Set([...perPageOptions, perPage])].sort((a, b) => a - b)}
					onPageChange={(_event, next) => update({ page: next + 1 })}
					onRowsPerPageChange={(event) => update({ perPage: Number(event.target.value), page: 1 })}
					ActionsComponent={PageActions}
					sx={{
						borderTop: 1,
						borderColor: "divider",
						"& .MuiTablePagination-toolbar": { flexWrap: { xs: "wrap", sm: "nowrap" }, justifyContent: "flex-end", px: { xs: 1, sm: 2 } },
						"& .MuiTablePagination-spacer": { display: { xs: "none", sm: "block" } },
					}}
				/>
			</Card>
			{onDeleteMany && count > 0 && (
				<Paper elevation={8} role="region" aria-label="Selection" sx={{ position: { sm: "sticky" }, bottom: 16, zIndex: 2, mt: 2, p: 2, border: 1, borderColor: "primary.main" }}>
					<Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}>
						<Tooltip title="Clear selection">
							<IconButton size="small" aria-label="Clear selection" onClick={() => select([])}>
								<CloseIcon fontSize="small" />
							</IconButton>
						</Tooltip>
						<Typography sx={{ fontWeight: 600 }}>{count === 1 ? "1 item selected" : `${formatNumber(count)} items selected`}</Typography>
						{total > rows.length && count < total && <Button onClick={() => void selectAll()}>Select all</Button>}
						<Box sx={{ ml: "auto" }}>
							<DeleteButton
								label="Remove"
								title={`Delete ${count} ${title}`}
								content={count === 1 ? "Are you sure you want to delete this item?" : `Are you sure you want to delete these ${count} items?`}
								successMessage={count === 1 ? "Element deleted" : `${count} elements deleted`}
								onDelete={() => onDeleteMany(selectedIds)}
								onDeleted={() => afterDelete(selectedIds)}
							/>
						</Box>
					</Stack>
					{bulkForm?.({ selectedIds, rows, clear: () => select([]) })}
				</Paper>
			)}
		</>
	);
};
