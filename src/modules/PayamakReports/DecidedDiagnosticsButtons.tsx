import { Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";

const { Spam, Useful, Unknown, Important } = PayamakReportPutProtectedInputDecidedDiagnosticsEnum;

const diagnosticsChoices = Object.values(PayamakReportPutProtectedInputDecidedDiagnosticsEnum);

export const isDecidedDiagnostics = (value: string): value is DecidedDiagnostics => diagnosticsChoices.some((choice) => choice === value);

export const decidedDiagnosticRanks: Record<DecidedDiagnostics, number> = {
	[Spam]: 0,
	[Unknown]: 0.5,
	[Useful]: 0.7,
	[Important]: 1,
};

const diagnosticButtons: { value: DecidedDiagnostics; color: "error" | "primary" | "success" }[] = [
	{ value: Spam, color: "error" },
	{ value: Useful, color: "primary" },
	{ value: Important, color: "success" },
];

export const DecidedDiagnosticsButtons = ({
	value,
	onChange,
	disabled,
	showLabel = true,
	size = "medium",
	fullWidth = true,
}: {
	value: string;
	onChange: (value: DecidedDiagnostics) => void;
	disabled?: boolean;
	showLabel?: boolean;
	size?: "small" | "medium";
	fullWidth?: boolean;
}) => (
	<Stack spacing={0.5}>
		{showLabel && (
			<Typography variant="body2" color="text.secondary">
				Decided Diagnostics
			</Typography>
		)}
		<ToggleButtonGroup
			exclusive
			fullWidth={fullWidth}
			size={size}
			value={value === "" ? null : value}
			disabled={disabled}
			onChange={(_event, next: string | null) => {
				if (next != null && isDecidedDiagnostics(next)) {
					onChange(next);
				}
			}}
		>
			{diagnosticButtons.map((choice) => (
				<ToggleButton key={choice.value} value={choice.value} color={choice.color}>
					{choice.value}
				</ToggleButton>
			))}
		</ToggleButtonGroup>
	</Stack>
);
