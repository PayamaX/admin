import type { GetListParams, QueryFunctionContext } from "react-admin";
import { GetProtectedPayamakReportOriginsRequest, PayamakReportsProtectedV1ControllerApi } from "../../api/gen/pro";
import { remoteConnectionConfig } from "../../RemoteConnectionConfig";

const api = new PayamakReportsProtectedV1ControllerApi(remoteConnectionConfig);

const readFilterString = (value: unknown) => {
	if (typeof value !== "string") {
		return undefined;
	}
	const trimmed = value.trim();
	return trimmed === "" ? undefined : trimmed;
};

export const PayamakReportOriginProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		const theParams: GetProtectedPayamakReportOriginsRequest = {};
		if (params.pagination) {
			theParams.page = params.pagination.page - 1;
			theParams.size = params.pagination.perPage;
		}
		if (params.sort) {
			theParams.sort = [`${params.sort.field},${params.sort.order}`];
		}
		const origin = readFilterString(params.filter?.origin);
		if (origin) {
			theParams.origin = origin;
		}
		const result = await api.getProtectedPayamakReportOrigins(theParams);
		return {
			data: (result.content?.map((item) => ({ ...item, id: item.origin })) as unknown as any[]) ?? [],
			total: result.page.totalElements ?? 0,
		};
	},
};
