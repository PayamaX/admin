import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { PayamakReportPutProtectedInputDecidedDiagnosticsEnum, type PayamakReportPutProtectedInputDecidedDiagnosticsEnum as DecidedDiagnostics } from "../../api/gen/pro";
import { categoryColor } from "../../theme";

const { Spam, Useful, Unknown, Important } = PayamakReportPutProtectedInputDecidedDiagnosticsEnum;

const diagnosticsChoices = Object.values(PayamakReportPutProtectedInputDecidedDiagnosticsEnum);

export const isDecidedDiagnostics = (value: string): value is DecidedDiagnostics => diagnosticsChoices.some((choice) => choice === value);

export const decidedDiagnosticRanks: Record<DecidedDiagnostics, number> = {
	[Spam]: 0,
	[Unknown]: 0.5,
	[Useful]: 0.7,
	[Important]: 1,
};

const quickChoices: DecidedDiagnostics[] = [Spam, Useful, Important];
const allChoices: DecidedDiagnostics[] = [Spam, Unknown, Useful, Important];

export const DecidedDiagnosticsButtons = ({
	value,
	onChange,
	disabled,
	withUnknown = false,
	fullWidth = false,
}: {
	value: string;
	onChange: (value: DecidedDiagnostics) => void;
	disabled?: boolean;
	/** Also offers "Unknown". */
	withUnknown?: boolean;
	fullWidth?: boolean;
}) => (
	<ToggleButtonGroup
		exclusive
		size="small"
		aria-label="Decided diagnostics"
		fullWidth={fullWidth}
		value={value === "" ? null : value}
		disabled={disabled}
		onChange={(_event, next: string | null) => {
			if (next != null && isDecidedDiagnostics(next)) {
				onChange(next);
			}
		}}
	>
		{(withUnknown ? allChoices : quickChoices).map((choice) => (
			<ToggleButton
				key={choice}
				value={choice}
				sx={(theme) => {
					const color = categoryColor(theme, choice);
					return {
						px: 1.25,
						py: 0.5,
						fontSize: "0.8125rem",
						"&:hover": { color },
						"&.Mui-selected, &.Mui-selected:hover": { color: theme.palette.getContrastText(color), bgcolor: color },
					};
				}}
			>
				{choice}
			</ToggleButton>
		))}
	</ToggleButtonGroup>
);
