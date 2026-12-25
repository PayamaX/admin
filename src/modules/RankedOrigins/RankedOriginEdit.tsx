import { Button } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import { Link, useNavigate } from "react-router-dom";
import { RecordPage, Section } from "../../shared/RecordPage";
import { RankedOriginDeleteButton } from "./RankedOriginDeleteButton";
import { RankedOriginForm } from "./RankedOriginForm";
import { RankedOriginProvider } from "./RankedOriginProvider";

export const RankedOriginEdit = () => {
	const navigate = useNavigate();
	const backToList = () => navigate("/RankedOrigins");

	return (
		<RecordPage
			name="RankedOrigins"
			title="Ranked Origin"
			getOne={RankedOriginProvider.getOne}
			actions={(id) => (
				<Button component={Link} to={`/RankedOrigins/${encodeURIComponent(id)}/show`} startIcon={<VisibilityIcon />}>
					Show
				</Button>
			)}
		>
			{(record) => (
				<Section sx={{ maxWidth: 640 }}>
					<RankedOriginForm
						key={JSON.stringify(record)}
						record={record}
						successMessage="Element updated"
						onSaved={backToList}
						actions={<RankedOriginDeleteButton record={record} onDeleted={backToList} />}
					/>
				</Section>
			)}
		</RecordPage>
	);
};
