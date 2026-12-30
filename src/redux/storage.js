export const storageKey = "tapresto-demo-v1";

export function loadDemo() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(data?.auth?.users) || !Array.isArray(data.cart?.items)) return undefined;
    const user = data.auth.user;
    if (user && !data.auth.users.some(item => item.id === user.id && item.role === user.role)) return undefined;
    if (!user || !data.auth.isAuthenticated) {
      data.auth.user = null;
      data.auth.isAuthenticated = false;
      data.cart.items = [];
    }
    return data;
  } catch {
    return undefined;
  }
}

export function saveDemo(store) {
  try {
    const state = store.getState();
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    return false;
  }
}
