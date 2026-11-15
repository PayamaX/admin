import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams, GetListParams, QueryFunctionContext } from "react-admin";
import { GetProtectedPayamakReportsRequest, PayamakReportRuleProcessResultsProtectedV1ControllerApi, PayamakReportsProtectedV1ControllerApi, type PayamakReportPutProtectedInput } from "../../api/gen/pro";
import { remoteConnectionConfig } from '../../RemoteConnectionConfig'

const api = new PayamakReportsProtectedV1ControllerApi(remoteConnectionConfig);
const ruleProcessResultsApi = new PayamakReportRuleProcessResultsProtectedV1ControllerApi(remoteConnectionConfig);

export const PayamakReportProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		console.log(params);
		var theParams: GetProtectedPayamakReportsRequest = {};
		if (params.pagination) {
			theParams.page = params.pagination?.page - 1;
			theParams.size = params.pagination?.perPage;
		}
		if (params.sort) {
			theParams.sort = [`${params.sort.field},${params.sort.order}`];
		}
		console.log(theParams);
		const result = await api.getProtectedPayamakReports(theParams);
		return {
			data: (result.content?.map((item) => ({ ...item, id: item.globalId })) as unknown as any[]) ?? [],
			total: result.page.totalElements ?? 0,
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

	setFlagged: async (globalId: string, flagged: boolean) => {
		return api.patchProtectedPayamakReportFlag({
			globalId,
			flagged,
		});
	},

	postpone: async (globalId: string) => {
		return api.patchProtectedPayamakReportPostpone({ globalId });
	},

	getRuleProcessResults: async (payamakReportGlobalId: string) => {
		return ruleProcessResultsApi.getPayamakReportRuleProcessResults({
			payamakReportGlobalId,
		});
	},

	put: async (globalId: string, input: PayamakReportPutProtectedInput) => {
		return api.putProtectedPayamakReport({
			globalId,
			payamakReportPutProtectedInput: input,
		});
	},
};
