import { endpoint } from "../../../../server.ts";

// The bucket is private: this is the address an asset's bytes are served from.
export const GET = endpoint("getAssetContent");
export const DELETE = endpoint("deleteAsset");
