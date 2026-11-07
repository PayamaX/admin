import { Show, SimpleShowLayout, TextField } from "react-admin";

export const PredefinedOriginDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="id" />
			<TextField source="globalId" label="Global ID" />
			<TextField source="origin" />
			<TextField source="rank" />
			<TextField source="position" />
			<TextField source="ownerGlobalId" />
		</SimpleShowLayout>
	</Show>
);
