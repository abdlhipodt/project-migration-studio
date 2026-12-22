import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { isPreviewHostname } from "./preview-host";

/** True when the current request is for a Lovable preview rather than the published site. */
export const getIsPreviewHost = createServerFn({ method: "GET" }).handler(async () => {
  return isPreviewHostname(new URL(getRequest().url).hostname);
});
