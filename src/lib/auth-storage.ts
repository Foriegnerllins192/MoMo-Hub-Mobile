import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const AUTH_KEY = 'momo_auth_data';

export interface AuthData {
    id: string;
    email?: string;
    businessName?: string;
}

/**
 * Platform-aware authentication storage
 * - Uses SecureStore on mobile (iOS/Android)
 * - Uses localStorage on web
 */
export const authStorage = {
    /**
     * Save authentication data
     */
    async saveAuthData(data: AuthData): Promise<void> {
        try {
            const jsonData = JSON.stringify(data);

            if (Platform.OS === 'web') {
                localStorage.setItem(AUTH_KEY, jsonData);
                console.log('[AuthStorage] Saved to localStorage:', data.id);
            } else {
                await SecureStore.setItemAsync(AUTH_KEY, jsonData);
                console.log('[AuthStorage] Saved to SecureStore:', data.id);
            }
        } catch (error) {
            console.error('[AuthStorage] Save failed:', error);
            throw error;
        }
    },

    /**
     * Get authentication data
     * Returns null if not found or invalid
     */
    async getAuthData(): Promise<AuthData | null> {
        try {
            let jsonData: string | null = null;

            if (Platform.OS === 'web') {
                jsonData = localStorage.getItem(AUTH_KEY);
            } else {
                jsonData = await SecureStore.getItemAsync(AUTH_KEY);
            }

            if (!jsonData) {
                console.log('[AuthStorage] No auth data found');
                return null;
            }

            // Validate that it's actually JSON, not HTML or other content
            if (jsonData.trim().startsWith('<')) {
                console.error('[AuthStorage] Invalid data detected (HTML), clearing...');
                await this.clearAuthData();
                return null;
            }

            const data = JSON.parse(jsonData) as AuthData;

            // Validate required fields
            if (!data.id) {
                console.error('[AuthStorage] Invalid auth data (missing id), clearing...');
                await this.clearAuthData();
                return null;
            }

            return data;
        } catch (error) {
            console.error('[AuthStorage] Get failed:', error);
            // Clear corrupted data
            await this.clearAuthData();
            return null;
        }
    },

    /**
     * Clear authentication data
     */
    async clearAuthData(): Promise<void> {
        try {
            if (Platform.OS === 'web') {
                localStorage.removeItem(AUTH_KEY);
                console.log('[AuthStorage] Cleared from localStorage');
            } else {
                await SecureStore.deleteItemAsync(AUTH_KEY);
                console.log('[AuthStorage] Cleared from SecureStore');
            }
        } catch (error) {
            console.error('[AuthStorage] Clear failed:', error);
        }
    },
};
