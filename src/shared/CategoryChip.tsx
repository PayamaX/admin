import { alpha, Chip } from "@mui/material";
import { categoryColor } from "../theme";

const stateLabels: Record<string, string> = { PENDING: "Pending", REVIEWED: "Reviewed", POSTPONED: "Postponed" };

/** A diagnosis or report state in its fixed colour. */
export const CategoryChip = ({ value }: { value?: string | null }) =>
	value ? (
		<Chip
			size="small"
			label={stateLabels[value] ?? value}
			sx={(theme) => ({ color: categoryColor(theme, value), bgcolor: alpha(categoryColor(theme, value), 0.12), fontWeight: 600, borderRadius: 1.5 })}
		/>
	) : null;
