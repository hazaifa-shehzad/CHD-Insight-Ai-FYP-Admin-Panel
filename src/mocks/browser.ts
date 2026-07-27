import { setupWorker } from "msw/browser";

import { adminHandlers } from "./handlers";

export const mockWorker = setupWorker(...adminHandlers);
