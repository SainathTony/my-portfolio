import { useId } from "react";

/** useId() output is not always valid inside url(#…) references. */
export function useSafeId() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
