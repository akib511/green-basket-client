/**
 * Defers effect work to a microtask so state updates from async fetches or
 * external data don't run synchronously during the commit phase.
 * Returns a cleanup function that cancels pending work and runs any cleanup
 * registered by the deferred callback.
 */
export function deferInEffect(work: () => void | (() => void)): () => void {
  let cancelled = false;
  let cleanup: void | (() => void);

  queueMicrotask(() => {
    if (!cancelled) {
      cleanup = work();
    }
  });

  return () => {
    cancelled = true;
    cleanup?.();
  };
}
