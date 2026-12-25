import { GetProtectedPayamakReportsStateEnum, PayamakReportRuleProcessResultsProtectedV1ControllerApi, PayamakReportsProtectedV1ControllerApi, type GetProtectedPayamakReportsRequest, type PayamakReportBatchPutProtectedInput, type PayamakReportProtectedPortable, type PayamakReportPutProtectedInput } from "../../api/gen/pro";
import { remoteConnectionConfig } from "../../RemoteConnectionConfig";
import { apiClientID } from "../../config";
import type { ListParams, ListResult } from "../../shared/useListState";

const api = new PayamakReportsProtectedV1ControllerApi(remoteConnectionConfig);
const ruleProcessResultsApi = new PayamakReportRuleProcessResultsProtectedV1ControllerApi(remoteConnectionConfig);

const reportStates = Object.values(GetProtectedPayamakReportsStateEnum);

const isReportState = (value: string | undefined): value is GetProtectedPayamakReportsStateEnum => reportStates.some((state) => state === value);

const readOptionalBoolean = (value: string | undefined) => (value === "true" ? true : value === "false" ? false : undefined);

const readFilterString = (value: string | undefined) => value?.trim() || undefined;

export const PayamakReportProvider = {
	getList: async ({ pagination, sort, filter }: ListParams): Promise<ListResult<PayamakReportProtectedPortable>> => {
		const request: GetProtectedPayamakReportsRequest = {
			client: apiClientID,
			page: pagination.page - 1,
			size: pagination.perPage,
			globalId: readFilterString(filter.globalId),
			origin: readFilterString(filter.origin),
			flagged: readOptionalBoolean(filter.flagged),
			equalDiagnostics: readOptionalBoolean(filter.equalDiagnostics),
		};
		if (sort) {
			request.sort = [`${sort.field},${sort.order}`];
		}
		if (isReportState(filter.state)) {
			request.state = [filter.state];
		}
		const result = await api.getProtectedPayamakReports(request);
		return { data: result.content ?? [], total: result.page?.totalElements ?? 0 };
	},

	getOne: async (globalId: string): Promise<PayamakReportProtectedPortable> => {
		const result = await api.getProtectedPayamakReport({ client: apiClientID, globalId });
		if (!result.globalId) {
			throw new Error("Missing globalID");
		}
		return result;
	},

	delete: async (globalId: string) => api.deleteProtectedPayamakReport({ client: apiClientID, globalId }),

	deleteMany: async (globalIds: string[]) => api.deleteProtectedPayamakReports({ client: apiClientID, globalIds }),

	setFlagged: async (globalId: string, flagged: boolean) => {
		return api.patchProtectedPayamakReportFlag({
			client: apiClientID,
			globalId,
			flagged,
		});
	},

	postpone: async (globalId: string) => {
		return api.patchProtectedPayamakReportPostpone({ client: apiClientID, globalId });
	},

	getRuleProcessResults: async (payamakReportGlobalId: string) => {
		return ruleProcessResultsApi.getPayamakReportRuleProcessResults({
			client: apiClientID,
			payamakReportGlobalId,
		});
	},

	put: async (globalId: string, input: PayamakReportPutProtectedInput) => {
		return api.putProtectedPayamakReport({
			client: apiClientID,
			globalId,
			payamakReportPutProtectedInput: input,
		});
	},

	putMany: async (input: PayamakReportBatchPutProtectedInput) => {
		return api.putProtectedPayamakReports({
			client: apiClientID,
			payamakReportBatchPutProtectedInput: input,
		});
	},
};
