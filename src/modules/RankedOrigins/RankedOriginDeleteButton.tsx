import type { RankedOriginProtectedPortable } from "../../api/gen/pro";
import { DeleteButton } from "../../shared/DeleteButton";
import { RankedOriginProvider } from "./RankedOriginProvider";

export const RankedOriginDeleteButton = ({ record, iconOnly, onDeleted }: { record: RankedOriginProtectedPortable; iconOnly?: boolean; onDeleted: () => void }) => {
	const { globalId } = record;
	if (!globalId) {
		return null;
	}
	return (
		<DeleteButton
			iconOnly={iconOnly}
			title={`Delete Ranked Origin ${record.origin ?? globalId}`}
			content="Are you sure you want to delete this Ranked Origin?"
			onDelete={() => RankedOriginProvider.delete(globalId)}
			onDeleted={onDeleted}
		/>
	);
};
