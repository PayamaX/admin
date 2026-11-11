import { Admin, Resource } from "react-admin";
import { Layout } from "./Layout";
import { dataProvider } from "./DataProvider";
import { authProvider } from "./AuthProvider";
import { RankedOriginCreate, RankedOriginEdit, RankedOriginDetails, RankedOrigins } from './modules/RankedOrigins/RankedOriginPackage'
import RankedOriginIcon from "@mui/icons-material/Book";
import { Dashboard } from './modules/Dashboard';

export const App = () => (
	<Admin authProvider={authProvider} dataProvider={dataProvider} layout={Layout} dashboard={Dashboard}>
		<Resource name="RankedOrigins" options={{ label: "Ranked Origins" }} icon={RankedOriginIcon} list={RankedOrigins} show={RankedOriginDetails} edit={RankedOriginEdit} create={RankedOriginCreate} />
	</Admin>
);
