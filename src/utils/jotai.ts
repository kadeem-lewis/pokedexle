/**
 * Dummy observable that is used when the client DB is not yet available.
 */

export const noClientDb = {
  subscribe() {
    return { unsubscribe() {} };
  },
};
