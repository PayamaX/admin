import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams, GetListParams, QueryFunctionContext } from "react-admin";
import { GetProtectedPayamakReportsRequest, PayamakReportProtectedV1ControllerApi } from "../../api/gen/pro";
import { remoteConnectionConfig } from '../../RemoteConnectionConfig'

const api = new PayamakReportProtectedV1ControllerApi(remoteConnectionConfig);

export const PayamakReportProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		console.log(params);
		var theParams: GetProtectedPayamakReportsRequest = { pageable: {}, filter: {} };
		if (params.pagination) {
			theParams.pageable = { page: params.pagination?.page, size: params.pagination?.perPage, ...theParams };
		}
		if (params.sort) {
			theParams.pageable = { sort: [`${params.sort.field},${params.sort.order}`], ...theParams };
		}
		console.log(theParams);
		const result = await api.getProtectedPayamakReports(theParams);
		return {
			data: (result.content?.map((item) => ({ ...item, id: item.globalId })) as unknown as any[]) ?? [],
			total: result.totalElements ?? 0,
		};
	},

	getOne: async <RecordType extends RaRecord = any>(params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		const result = await api.getProtectedPayamakReport({
			globalId: String(params.id),
		});

		if (!result.globalId) {
			throw new Error("Missing globalID");
		}

		return {
			data: {
				id: result.globalId,
				...result,
			} as RecordType,
		};
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	delete: async <RecordType extends RaRecord = any>({ id, previousData }: DeleteParams<RecordType>) => {
		const result = await api.deleteProtectedPayamakReport({ globalId: String(id) });

		return {
			data: {
				id: id,
				...previousData,
			} as RecordType,
		};
	},
	deleteMany: async <RecordType extends RaRecord = any>({ ids }: DeleteManyParams<RecordType>) => {
		var result = await api.deleteProtectedPayamakReports({
			globalIds: ids.map(String),
		});
		return { data: ids };
	},
};
