import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../shared/PageHeader";
import { Section } from "../../shared/RecordPage";
import { RankedOriginForm } from "./RankedOriginForm";

export const RankedOriginCreate = () => {
	const navigate = useNavigate();

	return (
		<>
			<PageHeader title="Create Ranked Origin" backTo="/RankedOrigins" />
			<Section sx={{ maxWidth: 640 }}>
			<RankedOriginForm
				successMessage="Element created"
				onSaved={(saved) => navigate(saved.globalId ? `/RankedOrigins/${encodeURIComponent(saved.globalId)}` : "/RankedOrigins")}
			/>
			</Section>
		</>
	);
};
