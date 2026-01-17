import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { useCustomers } from '../hooks/use-customers';
import { Search, Phone, Calendar, User } from 'lucide-react-native';
import { format } from 'date-fns';

const CustomerCard = ({ customer }: any) => (
    <TouchableOpacity style={styles.card}>
        <View style={styles.avatar}>
            <Text style={styles.avatarText}>
                {customer.name.substring(0, 2).toUpperCase()}
            </Text>
        </View>
        <div style={styles.info}>
            <Text style={styles.name}>{customer.name}</Text>
            <View style={styles.detailRow}>
                <Phone size={14} color="#64748b" style={styles.icon} />
                <Text style={styles.detailText}>{customer.phoneNumber}</Text>
            </View>
            <View style={styles.detailRow}>
                <Calendar size={14} color="#94a3b8" style={styles.icon} />
                <Text style={styles.subDetailText}>
                    Added {format(new Date(customer.createdAt), 'MMM d, yyyy')}
                </Text>
            </View>
        </div>
    </TouchableOpacity>
);

export default function CustomersScreen() {
    const [search, setSearch] = useState('');
    const { data: customers, isLoading } = useCustomers(search);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Customers</Text>
                <Text style={styles.subtitle}>Your customer database</Text>
            </View>

            <View style={styles.searchContainer}>
                <Search size={20} color="#94a3b8" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search customers..."
                    placeholderTextColor="#94a3b8"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0ea5e9" />
                </View>
            ) : (
                <FlatList
                    data={customers}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => <CustomerCard customer={item} />}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>
                                {search ? `No customers found matching "${search}"` : 'No customers listed yet'}
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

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
        marginBottom: 20,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#1e293b',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    avatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0ea5e9',
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 4,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    icon: {
        marginRight: 6,
    },
    detailText: {
        fontSize: 14,
        color: '#64748b',
    },
    subDetailText: {
        fontSize: 12,
        color: '#94a3b8',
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
});
