import {
    BulkDeleteButton,
    BulkDeleteButtonProps,
    DeleteManyParams,
    RaRecord,
} from "react-admin";

type Api = {
    deleteMany: <RecordType extends RaRecord = any>(
        params: DeleteManyParams<RecordType>
    ) => Promise<{
        data: RecordType["id"][];
    }>;
};

type BulkDeleteButtonXProps = BulkDeleteButtonProps & {
    api: Api;
};

export const BulkDeleteButtonX = ({
    api,
    ...props
}: BulkDeleteButtonXProps) => (
    <BulkDeleteButton
        {...props}
    	label="Remove"
		mutationMode="pessimistic"
        mutationOptions={{
            mutationFn: async ({ ids }) => {
                const result = await api.deleteMany({ ids: ids ?? [] });
                return result.data;
            },
        }}
    />
);