import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import { useTransactions } from '../hooks/use-transactions';
import { api } from '../lib/api';

const formSchema = z.object({
    type: z.enum(['Cash In', 'Cash Out', 'Bill Payment', 'Airtime']),
    amount: z.coerce.number().min(1, 'Amount must be positive'),
    fee: z.coerce.number().min(0).default(0),
    customerName: z.string().min(2, 'Name is required'),
    phoneNumber: z.string().min(10, 'Valid phone number required'),
    network: z.enum(['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money']),
    notes: z.string().optional().default(''),
    date: z.string(),
    time: z.string(),
});

type FormValues = {
    type: 'Cash In' | 'Cash Out' | 'Bill Payment' | 'Airtime';
    amount: number;
    fee: number;
    customerName: string;
    phoneNumber: string;
    network: 'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money';
    notes: string;
    date: string;
    time: string;
};

export default function NewTransactionScreen() {
    const router = useRouter();
    const { createTransaction } = useTransactions();
    const [loading, setLoading] = useState(false);

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            type: 'Cash In',
            amount: 0,
            fee: 0,
            customerName: '',
            phoneNumber: '',
            network: 'MTN MoMo',
            notes: '',
            date: format(new Date(), 'yyyy-MM-dd'),
            time: format(new Date(), 'HH:mm'),
        },
    });

    const watchPhone = watch('phoneNumber');
    const watchNetwork = watch('network');

    useEffect(() => {
        const lookupCustomer = async () => {
            if (watchPhone?.length >= 10 && watchNetwork) {
                try {
                    const res = await api.get('/customers/lookup', {
                        params: { phone_number: watchPhone, network: watchNetwork }
                    });
                    if (res.data) {
                        setValue('customerName', res.data.name);
                        // Optional: Show a subtle feedback that customer was found
                    }
                } catch (e) {
                    // Silent fail for lookup
                }
            }
        };
        lookupCustomer();
    }, [watchPhone, watchNetwork]);

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            await createTransaction.mutateAsync(values);
            Alert.alert('Success', 'Transaction recorded');
            router.back();
        } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    const types = ['Cash In', 'Cash Out', 'Bill Payment', 'Airtime'];
    const networks = ['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'];

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>New Transaction</Text>
                    <Text style={styles.subtitle}>Record a MoMo transaction</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Transaction Type</Text>
                        <View style={styles.chipGroup}>
                            {types.map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[
                                        styles.chip,
                                        watch('type') === type && styles.chipActive
                                    ]}
                                    onPress={() => setValue('type', type as any)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        watch('type') === type && styles.chipTextActive
                                    ]}>{type}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Amount (GHS)</Text>
                            <Controller
                                control={control}
                                name="amount"
                                render={({ field: { onChange, value } }) => (
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        onChangeText={onChange}
                                        value={value.toString()}
                                        placeholder="0.00"
                                        autoFocus={true}
                                    />
                                )}
                            />
                            {errors.amount && <Text style={styles.errorText}>{errors.amount.message as string}</Text>}
                        </View>
                        <View style={[styles.inputContainer, { flex: 1 }]}>
                            <Text style={styles.label}>Fee (GHS)</Text>
                            <Controller
                                control={control}
                                name="fee"
                                render={({ field: { onChange, value } }) => (
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        onChangeText={onChange}
                                        value={value.toString()}
                                        placeholder="0.00"
                                    />
                                )}
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Mobile Network</Text>
                        <View style={styles.chipGroup}>
                            {networks.map((net) => (
                                <TouchableOpacity
                                    key={net}
                                    style={[
                                        styles.chip,
                                        watch('network') === net && styles.chipActive
                                    ]}
                                    onPress={() => setValue('network', net as any)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        watch('network') === net && styles.chipTextActive
                                    ]}>{net}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Phone Number</Text>
                        <Controller
                            control={control}
                            name="phoneNumber"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={styles.input}
                                    keyboardType="phone-pad"
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="0244 000 000"
                                />
                            )}
                        />
                        {errors.phoneNumber && <Text style={styles.errorText}>{errors.phoneNumber.message as string}</Text>}
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Customer Name</Text>
                        <Controller
                            control={control}
                            name="customerName"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={styles.input}
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="John Doe"
                                />
                            )}
                        />
                        {errors.customerName && <Text style={styles.errorText}>{errors.customerName.message as string}</Text>}
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Notes</Text>
                        <Controller
                            control={control}
                            name="notes"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    multiline
                                    numberOfLines={3}
                                    onChangeText={onChange}
                                    value={value}
                                    placeholder="Optional details..."
                                />
                            )}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.submitBtn}
                        onPress={handleSubmit(onSubmit as any)}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitBtnText}>Save Transaction</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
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
        padding: 20,
    },
    header: {
        marginBottom: 25,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748b',
    },
    form: {
        gap: 15,
    },
    inputContainer: {
        marginBottom: 5,
    },
    row: {
        flexDirection: 'row',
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
        borderRadius: 10,
        paddingHorizontal: 15,
        fontSize: 16,
        color: '#1e293b',
        backgroundColor: '#f8fafc',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
        paddingTop: 12,
    },
    chipGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        backgroundColor: '#f8fafc',
    },
    chipActive: {
        backgroundColor: '#0ea5e9',
        borderColor: '#0ea5e9',
    },
    chipText: {
        fontSize: 13,
        color: '#64748b',
        fontWeight: '500',
    },
    chipTextActive: {
        color: '#fff',
    },
    submitBtn: {
        height: 55,
        backgroundColor: '#0ea5e9',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#0ea5e9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    cancelBtn: {
        height: 55,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelBtnText: {
        color: '#64748b',
        fontSize: 16,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 12,
        marginTop: 4,
    },
});
