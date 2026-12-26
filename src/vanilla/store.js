/**
 * Small observable state container for replacing React state/context.
 * Stores are framework-independent and can be consumed by any DOM view.
 */
export function createStore(initialState) {
  let state = initialState;
  const subscribers = new Set();

  function notify() {
    for (const subscriber of subscribers) subscriber(state);
  }

  return Object.freeze({
    getState() {
      return state;
    },
    setState(nextState) {
      const value = typeof nextState === "function" ? nextState(state) : nextState;
      if (Object.is(value, state)) return state;
      state = value;
      notify();
      return state;
    },
    subscribe(subscriber, { immediate = false } = {}) {
      subscribers.add(subscriber);
      if (immediate) subscriber(state);
      return () => subscribers.delete(subscriber);
    },
  });
}
