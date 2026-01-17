import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTransactions } from '../hooks/use-transactions';
import { Search, Filter, Trash2, Calendar, Clock, Plus } from 'lucide-react-native';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';

const TransactionItem = ({ tx, onDelete }: any) => (
    <View style={styles.card}>
        <View style={styles.txHeader}>
            <View>
                <Text style={styles.customerName}>{tx.customer?.name || 'Unknown'}</Text>
                <Text style={styles.customerPhone}>{tx.customer?.phoneNumber || '-'}</Text>
            </View>
            <View style={[styles.badge, tx.type === 'Cash In' ? styles.badgeIn : styles.badgeOut]}>
                <Text style={[styles.badgeText, tx.type === 'Cash In' ? styles.badgeTextIn : styles.badgeTextOut]}>
                    {tx.type}
                </Text>
            </View>
        </View>

        <View style={styles.txDetails}>
            <View style={styles.amountRow}>
                <Text style={styles.amount}>GHS {Number(tx.amount).toLocaleString()}</Text>
                {Number(tx.fee) > 0 && (
                    <Text style={styles.fee}>Fee: GHS {Number(tx.fee).toLocaleString()}</Text>
                )}
            </View>

            <View style={styles.footerRow}>
                <View style={styles.dateTime}>
                    <Calendar size={12} color="#94a3b8" />
                    <Text style={styles.footerText}>{format(new Date(tx.date), 'MMM d, yyyy')}</Text>
                    <Clock size={12} color="#94a3b8" style={{ marginLeft: 8 }} />
                    <Text style={styles.footerText}>{tx.time}</Text>
                </View>

                <TouchableOpacity onPress={() => onDelete(tx.id)} style={styles.deleteBtn}>
                    <Trash2 size={16} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    </View>
);

export default function TransactionsScreen() {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('all');

    const { transactions, deleteTransaction } = useTransactions({
        type: filterType === 'all' ? undefined : filterType,
    });

    const filteredData = transactions.data?.filter(tx =>
        tx.customer?.name.toLowerCase().includes(search.toLowerCase()) ||
        tx.customer?.phoneNumber.includes(search)
    );

    const handleDelete = (id: number) => {
        Alert.alert(
            "Delete Transaction",
            "Are you sure you want to remove this record? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteTransaction.mutateAsync(id);
                        } catch (err) {
                            Alert.alert("Error", "Could not delete transaction");
                        }
                    }
                }
            ]
        );
    };

    const types = ['all', 'Cash In', 'Cash Out', 'Bill Payment', 'Airtime'];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Transactions</Text>
                <Text style={styles.subtitle}>Manage your business history</Text>
            </View>

            <View style={styles.searchContainer}>
                <Search size={20} color="#94a3b8" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or phone..."
                    placeholderTextColor="#94a3b8"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <View style={styles.filterWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    {types.map(type => (
                        <TouchableOpacity
                            key={type}
                            style={[styles.filterChip, filterType === type && styles.filterChipActive]}
                            onPress={() => setFilterType(type)}
                        >
                            <Text style={[styles.filterText, filterType === type && styles.filterTextActive]}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {transactions.isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0ea5e9" />
                </View>
            ) : (
                <FlatList
                    data={filteredData}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TransactionItem tx={item} onDelete={handleDelete} />
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No transactions found</Text>
                        </View>
                    }
                />
            )}

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/new-transaction')}
            >
                <Plus size={24} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

// Nested ScrollView issue prevention (React Native doesn't like ScrollView inside View without flex)
import { ScrollView } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        padding: 20,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        marginTop: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        marginHorizontal: 20,
        paddingHorizontal: 15,
        borderRadius: 12,
        height: 50,
        marginBottom: 15,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#1e293b',
    },
    filterWrapper: {
        height: 40,
        marginBottom: 15,
    },
    filterScroll: {
        paddingHorizontal: 20,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterChipActive: {
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        borderColor: '#0ea5e9',
    },
    filterText: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: '500',
    },
    filterTextActive: {
        color: '#0ea5e9',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    txHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    customerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    customerPhone: {
        fontSize: 12,
        color: '#64748b',
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeIn: {
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    badgeOut: {
        backgroundColor: 'rgba(241, 245, 249, 1)',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    badgeTextIn: {
        color: '#15803d',
    },
    badgeTextOut: {
        color: '#475569',
    },
    txDetails: {
        gap: 8,
    },
    amountRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
    },
    amount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    fee: {
        fontSize: 12,
        color: '#64748b',
        fontStyle: 'italic',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    dateTime: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 11,
        color: '#94a3b8',
        marginLeft: 4,
    },
    deleteBtn: {
        padding: 8,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        paddingTop: 50,
        alignItems: 'center',
    },
    emptyText: {
        color: '#94a3b8',
        fontSize: 16,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#0ea5e9',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
});
