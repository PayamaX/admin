import { Show, SimpleShowLayout, TextField } from "react-admin";
import { OriginPayamakReportsLink } from "./OriginPayamakReportsLink";

export const RankedOriginDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="id" />
			<TextField source="globalId" label="Global ID" />
			<OriginPayamakReportsLink source="origin" label="Origin" />
			<TextField source="rank" />
			<TextField source="position" />
			<TextField source="ownerGlobalId" />
		</SimpleShowLayout>
	</Show>
);
