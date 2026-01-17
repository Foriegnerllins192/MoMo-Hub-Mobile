import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Platform-agnostic storage utility
 * Uses SecureStore on native platforms and localStorage on web
 */
export const storage = {
    async getItem(key: string): Promise<string | null> {
        if (Platform.OS === 'web') {
            // Use localStorage on web
            return localStorage.getItem(key);
        } else {
            // Use SecureStore on native platforms
            return await SecureStore.getItemAsync(key);
        }
    },

    async setItem(key: string, value: string): Promise<void> {
        if (Platform.OS === 'web') {
            // Use localStorage on web
            localStorage.setItem(key, value);
        } else {
            // Use SecureStore on native platforms
            await SecureStore.setItemAsync(key, value);
        }
    },

    async removeItem(key: string): Promise<void> {
        if (Platform.OS === 'web') {
            // Use localStorage on web
            localStorage.removeItem(key);
        } else {
            // Use SecureStore on native platforms
            await SecureStore.deleteItemAsync(key);
        }
    },
};
