import { PayamakReportsProtectedV1ControllerApi, type GetProtectedPayamakReportOriginsRequest, type PayamakReportOriginProtectedPortable } from "../../api/gen/pro";
import { remoteConnectionConfig } from "../../RemoteConnectionConfig";
import { apiClientID } from "../../config";
import type { ListParams, ListResult } from "../../shared/useListState";

const api = new PayamakReportsProtectedV1ControllerApi(remoteConnectionConfig);

export const PayamakReportOriginProvider = {
	getList: async ({ pagination, sort, filter }: ListParams): Promise<ListResult<PayamakReportOriginProtectedPortable>> => {
		const request: GetProtectedPayamakReportOriginsRequest = {
			client: apiClientID,
			page: pagination.page - 1,
			size: pagination.perPage,
		};
		if (sort) {
			request.sort = [`${sort.field},${sort.order}`];
		}
		const origin = filter.origin?.trim();
		if (origin) {
			request.origin = origin;
		}
		const result = await api.getProtectedPayamakReportOrigins(request);
		return { data: result.content ?? [], total: result.page?.totalElements ?? 0 };
	},
};
