import { contactHandlers } from "./contact";
import { eventHandlers } from "./events";
import { pushHandlers } from "./push";
import { tagHandlers } from "./tags";
import { uploadHandlers } from "./uploads";
import { userHandlers } from "./user";

export const handlers = [
  ...userHandlers,
  ...eventHandlers,
  ...contactHandlers,
  ...tagHandlers,
  ...uploadHandlers,
  ...pushHandlers,
];
