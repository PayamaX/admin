import { Button, IconButton, Stack, Tooltip } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import { Link, useNavigate } from "react-router-dom";
import { deletedColumn, updatedColumn } from "../../shared/DateTime";
import { TextFilter } from "../../shared/Filters";
import { ListPage } from "../../shared/ListPage";
import { OriginPayamakReportsLink } from "./OriginPayamakReportsLink";
import { RankedOriginDeleteButton } from "./RankedOriginDeleteButton";
import { RankedOriginProvider } from "./RankedOriginProvider";

const recordPath = (globalId = "") => `/RankedOrigins/${encodeURIComponent(globalId)}`;

export const RankedOrigins = () => {
	const navigate = useNavigate();

	return (
		<ListPage
			name="RankedOrigins"
			title="Ranked Origins"
			getId={(record) => record.globalId ?? ""}
			getList={RankedOriginProvider.getList}
			onDeleteMany={RankedOriginProvider.deleteMany}
			onRowClick={(record) => navigate(`${recordPath(record.globalId)}/show`)}
			exportable
			actions={
				<Button variant="contained" component={Link} to="/RankedOrigins/create" startIcon={<AddIcon />}>
					Create
				</Button>
			}
			filters={({ values, set }) => <TextFilter label="Origin" value={values.Origin ?? ""} onChange={(value) => set("Origin", value)} />}
			columns={({ onDeleted }) => [
				{ key: "origin", label: "Origin", sortBy: "origin", render: (record) => <OriginPayamakReportsLink origin={record.origin} /> },
				{ key: "rank", label: "Rank", sortBy: "rank", render: (record) => record.rank },
				updatedColumn,
				deletedColumn,
				{
					key: "actions",
					render: (record) => (
						<Stack direction="row" sx={{ justifyContent: "flex-end" }}>
							<Tooltip title="Edit">
								<IconButton size="small" aria-label="Edit" component={Link} to={recordPath(record.globalId)} onClick={(event) => event.stopPropagation()}>
									<EditIcon fontSize="small" />
								</IconButton>
							</Tooltip>
							<RankedOriginDeleteButton iconOnly record={record} onDeleted={() => onDeleted(record.globalId ?? "")} />
						</Stack>
					),
				},
			]}
		/>
	);
};
