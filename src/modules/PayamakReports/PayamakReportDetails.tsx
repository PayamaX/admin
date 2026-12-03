import { BooleanField, Show, SimpleShowLayout, TextField, useRecordContext } from "react-admin";
import { Typography } from "@mui/material";
import { OriginRankField } from "./OriginRankField";
import { PayamakReportReviewForm } from "./PayamakReportReviewForm";
import { PayamakReportRuleProcessResults } from "./PayamakReportRuleProcessResults";
import { TextDirection } from "./TextDirection";

const PayamakBodyField = (_props: { label?: string; source?: string }) => {
	const record = useRecordContext();
	const payamak = typeof record?.body === "string" ? record.body : "";
	const direction = TextDirection(payamak);
	return (
		<Typography component="span" dir={direction} sx={{ display: "block", textAlign: "start", unicodeBidi: "isolate", whiteSpace: "pre-wrap" }}>
			{payamak}
		</Typography>
	);
};

export const PayamakReportDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="globalId" label="Global ID" />
			<TextField source="state" label="State" />
			<OriginRankField source="origin" label="Origin" />
			<PayamakBodyField source="body" label="Body" />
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
