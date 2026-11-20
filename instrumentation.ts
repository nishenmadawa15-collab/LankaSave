// Next's server instrumentation hook. `onRequestError` fires for every uncaught
// error in a server component, route handler or server action, in both the
// Node.js and Edge runtimes.
//
// Nothing is read from `request` except the method and the path (and the path
// loses its query string downstream): not the body, not the headers, not the
// cookies. With SENTRY_DSN unset this hook does nothing at all.
//
// The import is relative rather than "@/lib/sentry" because this file sits
// outside src/ and is loaded by Next before the app's module graph.
import { captureServerError } from "./src/lib/sentry";

import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  captureServerError(error, {
    where: `next:${context.routerKind}`,
    path: request.path,
    method: request.method,
    routeType: context.routeType,
  });
};
