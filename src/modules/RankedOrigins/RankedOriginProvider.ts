import { RankedOriginsProtectedV1ControllerApi, ResponseError, type GetProtectedRankedOriginsRequest, type RankedOriginProtectedInput, type RankedOriginProtectedPortable } from "../../api/gen/pro";
import { remoteConnectionConfig } from "../../RemoteConnectionConfig";
import { apiClientID } from "../../config";
import type { ListParams, ListResult } from "../../shared/useListState";

const api = new RankedOriginsProtectedV1ControllerApi(remoteConnectionConfig);

export const RankedOriginProvider = {
	getList: async ({ pagination, sort, filter }: ListParams): Promise<ListResult<RankedOriginProtectedPortable>> => {
		const request: GetProtectedRankedOriginsRequest = {
			client: apiClientID,
			page: pagination.page - 1,
			size: pagination.perPage,
		};
		if (sort) {
			request.sort = [`${sort.field},${sort.order}`];
		}
		const origin = (filter.Origin ?? filter.origin ?? "").trim();
		if (origin !== "") {
			request.origin = origin;
		}
		const result = await api.getProtectedRankedOrigins(request);
		return { data: result.content ?? [], total: result.page?.totalElements ?? 0 };
	},

	getOne: async (globalId: string): Promise<RankedOriginProtectedPortable> => {
		const result = await api.getProtectedRankedOriginByGlobalId({ client: apiClientID, globalId });
		if (!result.globalId) {
			throw new Error("Missing globalID");
		}
		return result;
	},

	findByOrigin: async (origin: string): Promise<RankedOriginProtectedPortable | null> => {
		try {
			const response = await api.getProtectedRankedOriginByOriginRaw({ client: apiClientID, origin });
			if (response.raw.status === 204) {
				return null;
			}
			return await response.value();
		} catch (error) {
			if (error instanceof ResponseError && error.response.status === 404) {
				return null;
			}
			throw error;
		}
	},

	save: async (input: RankedOriginProtectedInput) => api.postProtectedRankedOrigin({ client: apiClientID, rankedOriginProtectedInput: input }),

	saveMany: async (items: RankedOriginProtectedInput[]) => api.postProtectedRankedOrigins({ client: apiClientID, rankedOriginBatchProtectedInput: { items } }),

	delete: async (globalId: string) => api.deleteProtectedRankedOrigin({ client: apiClientID, globalId }),

	deleteMany: async (globalIds: string[]) => api.deleteProtectedRankedOrigins({ client: apiClientID, globalIds }),
};
