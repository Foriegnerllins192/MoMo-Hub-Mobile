import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LockKeyhole } from 'lucide-react-native';
import { authStorage } from '../lib/auth-storage';
import { api } from '../lib/api';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    pin: z.string().min(4, 'PIN must be at least 4 digits'),
});

const setupSchema = z.object({
    businessName: z.string().min(2, 'Business name is required'),
    email: z.string().email('Invalid email address'),
    pin: z.string().min(4, 'PIN must be at least 4 digits'),
});

export default function LoginScreen({ navigation }: any) {
    const [isSetup, setIsSetup] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver((isSetup ? setupSchema : loginSchema) as any),
        defaultValues: {
            businessName: '',
            email: '',
            pin: '',
        },
    });

    const onSubmit = async (values: any) => {
        setLoading(true);
        try {
            const endpoint = isSetup ? '/auth/setup' : '/auth/login';
            console.log('[LOGIN] Making request to:', endpoint);
            console.log('[LOGIN] Request data:', values);

            const response = await api.post(endpoint, values);

            console.log('[LOGIN] Response status:', response.status);
            console.log('[LOGIN] Response headers:', response.headers);
            console.log('[LOGIN] Response data type:', typeof response.data);
            console.log('[LOGIN] Response data (first 500 chars):',
                typeof response.data === 'string'
                    ? response.data.substring(0, 500)
                    : JSON.stringify(response.data).substring(0, 500)
            );

            if (response.data) {
                // Validate that response.data is actually a user object, not HTML
                if (typeof response.data === 'string') {
                    console.error('[LOGIN] ERROR: Received HTML/string instead of user object!');
                    console.error('[LOGIN] Full response:', response.data.substring(0, 1000));
                    alert('Server error: Received invalid response. Please check if the backend server is running on http://localhost:5000');
                    return;
                }

                if (!response.data.id) {
                    console.error('[LOGIN] ERROR: User object missing ID!', response.data);
                    alert('Server error: User data is missing ID field');
                    return;
                }

                console.log('[LOGIN] Success! User ID:', response.data.id);

                // Save auth data using platform-aware storage
                await authStorage.saveAuthData(response.data);

                // Update the query cache to trigger reactivity in _layout
                queryClient.setQueryData(["auth"], response.data);

                // Navigate to tabs
                router.replace('/(tabs)');
            }
        } catch (error: any) {
            console.error('[LOGIN] Request failed!');
            console.error('[LOGIN] Error:', error);
            console.error('[LOGIN] Error response:', error.response);
            alert(error.response?.data?.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsSetup(!isSetup);
        reset();
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Image
                        source={require('../../assets/images/icon.png')} // Fallback to icon
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.subtitle}>
                        {isSetup ? 'Create your vendor account' : 'Enter your email and PIN to access your dashboard'}
                    </Text>
                </View>

                <View style={styles.form}>
                    {isSetup && (
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Business Name</Text>
                            <Controller
                                control={control}
                                name="businessName"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <TextInput
                                        style={[styles.input, errors.businessName && styles.inputError]}
                                        onBlur={onBlur}
                                        onChangeText={onChange}
                                        value={value}
                                        placeholder="My Mobile Money Shop"
                                        placeholderTextColor="#94a3b8"
                                    />
                                )}
                            />
                            {errors.businessName && <Text style={styles.errorText}>{errors.businessName.message as string}</Text>}
                        </View>
                    )}

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email Address</Text>
                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[styles.input, errors.email && styles.inputError]}
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="vendor@example.com"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            )}
                        />
                        {errors.email && <Text style={styles.errorText}>{errors.email.message as string}</Text>}
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Security PIN</Text>
                        <Controller
                            control={control}
                            name="pin"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[styles.input, styles.pinInput, errors.pin && styles.inputError]}
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="••••"
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry
                                    keyboardType="numeric"
                                    maxLength={6}
                                />
                            )}
                        />
                        {errors.pin && <Text style={styles.errorText}>{errors.pin.message as string}</Text>}
                    </View>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleSubmit(onSubmit)}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>
                                {isSetup ? 'Create Account' : 'Unlock Dashboard'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={toggleMode} style={styles.toggleContainer}>
                        <Text style={styles.toggleText}>
                            {isSetup ? 'Already have an account? Login' : 'First time here? Set up account'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logo: {
        height: 100,
        width: 200,
        marginBottom: 20,
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 8,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 16,
        color: '#1e293b',
    },
    pinInput: {
        textAlign: 'center',
        fontSize: 24,
        letterSpacing: 10,
    },
    inputError: {
        borderColor: '#ef4444',
    },
    errorText: {
        color: '#ef4444',
        fontSize: 12,
        marginTop: 4,
    },
    button: {
        height: 55,
        backgroundColor: '#0ea5e9',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#0ea5e9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    toggleContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    toggleText: {
        color: '#64748b',
        fontSize: 14,
    },
});
