import { Box, Chip, Stack, Typography } from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import { CategoryChip } from "../../shared/CategoryChip";
import { Field, FieldList, RecordPage, Section } from "../../shared/RecordPage";
import { OriginRankField } from "./OriginRankField";
import { PayamakReportProvider } from "./PayamakReportProvider";
import { PayamakReportReviewForm } from "./PayamakReportReviewForm";
import { PayamakReportRuleProcessResults } from "./PayamakReportRuleProcessResults";
import { TextDirection } from "./TextDirection";

export const PayamakReportDetails = () => (
	<RecordPage name="PayamakReports" title="Payamak Report" getOne={PayamakReportProvider.getOne}>
		{(record) => {
			const payamak = record.body ?? "";
			return (
				<Box sx={{ display: "grid", gap: 2, alignItems: "start", gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) 380px" } }}>
					<Section>
						<Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
							<OriginRankField origin={record.origin ?? ""} />
							<CategoryChip value={record.state} />
							{record.flagged && <Chip size="small" color="error" variant="outlined" icon={<FlagIcon />} label="Flagged" />}
						</Stack>
						<Typography dir={TextDirection(payamak)} sx={{ fontSize: "1.125rem", lineHeight: 1.9, textAlign: "start", unicodeBidi: "isolate", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
							{payamak}
						</Typography>
					</Section>
					<Section title="Review" sx={{ gridRow: { lg: "span 3" }, position: { lg: "sticky" }, top: 24 }}>
						<PayamakReportReviewForm record={record} />
					</Section>
					<Section title="Details">
						<FieldList>
							<Field label="Detected Diagnostics">
								<CategoryChip value={record.detectedDiagnostics} />
							</Field>
							<Field label="Expected Diagnostics">{record.expectedDiagnostics && <CategoryChip value={record.expectedDiagnostics} />}</Field>
							<Field label="Reporter">{record.reporterUserGlobalId}</Field>
							<Field label="Reporter Comment" wide>
								{record.reporterComment}
							</Field>
							<Field label="Sha512" wide>
								{record.sha512}
							</Field>
						</FieldList>
					</Section>
					<PayamakReportRuleProcessResults globalId={record.globalId ?? ""} />
				</Box>
			);
		}}
	</RecordPage>
);
