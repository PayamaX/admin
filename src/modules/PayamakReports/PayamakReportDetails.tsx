import { BooleanField, Show, SimpleShowLayout, TextField } from "react-admin";
import { OriginRankField } from "./OriginRankField";
import { PayamakReportReviewForm } from "./PayamakReportReviewForm";
import { PayamakReportRuleProcessResults } from "./PayamakReportRuleProcessResults";

export const PayamakReportDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="globalId" label="Global ID" />
			<TextField source="state" label="State" />
			<OriginRankField source="origin" label="Origin" />
			<TextField source="body" label="Body" />
			<TextField source="sha512" label="Sha512" />
			<TextField source="reporterUserGlobalId" label="Reporter" />
			<TextField source="reporterComment" label="Reporter Comment" />
			<BooleanField source="flagged" label="Flagged" />
			<TextField source="detectedDiagnostics" label="Detected Diagnostics" />
			<TextField source="expectedDiagnostics" label="Expected Diagnostics" />
		</SimpleShowLayout>
		<PayamakReportRuleProcessResults />
		<PayamakReportReviewForm />
	</Show>
);
