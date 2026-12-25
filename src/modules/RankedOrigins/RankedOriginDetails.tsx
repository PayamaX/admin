import { Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Create";
import { Link } from "react-router-dom";
import { Field, FieldList, RecordPage, Section } from "../../shared/RecordPage";
import { OriginPayamakReportsLink } from "./OriginPayamakReportsLink";
import { RankedOriginProvider } from "./RankedOriginProvider";

export const RankedOriginDetails = () => (
	<RecordPage
		name="RankedOrigins"
		title="Ranked Origin"
		getOne={RankedOriginProvider.getOne}
		actions={(id) => (
			<Button variant="contained" component={Link} to={`/RankedOrigins/${encodeURIComponent(id)}`} startIcon={<EditIcon />}>
				Edit
			</Button>
		)}
	>
		{(record) => (
			<Section>
				<FieldList>
					<Field label="Origin">
						<OriginPayamakReportsLink origin={record.origin} />
					</Field>
					<Field label="Rank">{record.rank}</Field>
					<Field label="Position">{record.position}</Field>
					<Field label="Owner">{record.ownerGlobalId}</Field>
					<Field label="Comment" wide>
						{record.comment}
					</Field>
				</FieldList>
			</Section>
		)}
	</RecordPage>
);
