import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_STORAGE = '1000_api_key';

export async function getApiKey(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_STORAGE);
}

export async function setApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEY_STORAGE, key);
}

export async function deleteApiKey(): Promise<void> {
  await AsyncStorage.removeItem(KEY_STORAGE);
}
