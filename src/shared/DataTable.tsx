import { useRef, type ReactNode } from "react";
import { Checkbox, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel } from "@mui/material";
import type { Sort } from "./useListState";

export type Column<T> = {
	key: string;
	label?: string;
	/** Field sent to the API when sorting. Leave out for a column that cannot be sorted. */
	sortBy?: string;
	numeric?: boolean;
	render: (row: T) => ReactNode;
};

export const formatNumber = (value: number | null | undefined) => (value == null ? "" : value.toLocaleString());

export const DataTable = <T,>({
	columns,
	rows,
	getId,
	sort,
	onSort,
	selectedIds,
	onSelect,
	onRowClick,
	getRowTitle,
	loading = false,
}: {
	columns: Column<T>[];
	rows: T[];
	getId: (row: T) => string;
	sort: Sort;
	onSort: (sort: Sort) => void;
	selectedIds?: string[];
	onSelect?: (ids: string[]) => void;
	onRowClick?: (row: T) => void;
	getRowTitle?: (row: T) => string | undefined;
	/** Shows placeholder rows until the first result arrives. */
	loading?: boolean;
}) => {
	const lastToggled = useRef<string | null>(null);
	const selected = new Set(selectedIds);
	const pageIds = rows.map(getId);
	const selectedOnPage = pageIds.filter((id) => selected.has(id)).length;

	const toggle = (id: string, range: boolean) => {
		const checked = !selected.has(id);
		const from = range && lastToggled.current != null ? pageIds.indexOf(lastToggled.current) : -1;
		const to = pageIds.indexOf(id);
		const ids = from === -1 ? [id] : pageIds.slice(Math.min(from, to), Math.max(from, to) + 1);
		const next = new Set(selected);
		ids.forEach((item) => (checked ? next.add(item) : next.delete(item)));
		lastToggled.current = id;
		onSelect?.([...next]);
	};

	return (
		<TableContainer>
			<Table size="small">
				<TableHead>
					<TableRow>
						{onSelect && (
							<TableCell padding="checkbox">
								<Checkbox
									size="small"
									slotProps={{ input: { "aria-label": "Select all on this page" } }}
									checked={rows.length > 0 && selectedOnPage === rows.length}
									indeterminate={selectedOnPage > 0 && selectedOnPage < rows.length}
									onChange={(event) => {
										const onPage = new Set(pageIds);
										onSelect(event.target.checked ? [...new Set([...selected, ...pageIds])] : [...selected].filter((id) => !onPage.has(id)));
									}}
								/>
							</TableCell>
						)}
						{columns.map(({ key, label, sortBy, numeric }) => {
							const active = sortBy != null && sort.field === sortBy;
							const direction = sort.order === "DESC" ? "desc" : "asc";
							return (
								<TableCell key={key} align={numeric ? "right" : "left"} sortDirection={active ? direction : false}>
									{sortBy == null ? (
										label
									) : (
										<TableSortLabel
											active={active}
											direction={active ? direction : "asc"}
											onClick={() => onSort({ field: sortBy, order: active && sort.order === "ASC" ? "DESC" : "ASC" })}
										>
											{label}
										</TableSortLabel>
									)}
								</TableCell>
							);
						})}
					</TableRow>
				</TableHead>
				<TableBody sx={{ "& tr:last-child td": { borderBottom: 0 } }}>
					{loading &&
						[0, 1, 2, 3, 4].map((row) => (
							<TableRow key={row}>
								<TableCell colSpan={columns.length + (onSelect ? 1 : 0)} sx={{ py: 1.5 }}>
									<Skeleton />
								</TableCell>
							</TableRow>
						))}
					{rows.map((row) => {
						const id = getId(row);
						return (
							<TableRow
								key={id}
								hover
								selected={selected.has(id)}
								title={getRowTitle?.(row)}
								onClick={onRowClick && (() => onRowClick(row))}
								sx={{ cursor: onRowClick ? "pointer" : undefined }}
							>
								{onSelect && (
									<TableCell padding="checkbox" onClick={(event) => event.stopPropagation()}>
										<Checkbox
											size="small"
											slotProps={{ input: { "aria-label": "Select this row" } }}
											checked={selected.has(id)}
											onClick={(event) => toggle(id, event.shiftKey)}
										/>
									</TableCell>
								)}
								{columns.map((column) => (
									<TableCell key={column.key} align={column.numeric ? "right" : "left"}>
										{column.render(row)}
									</TableCell>
								))}
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
