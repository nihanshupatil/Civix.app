import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@civix/local-state-v2';

export async function loadState() {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export async function saveState(state) {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
export async function clearState() { await AsyncStorage.removeItem(KEY); }
