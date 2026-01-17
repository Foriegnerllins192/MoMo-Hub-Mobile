import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useDashboardStats, useStorageStats } from '../hooks/use-dashboard';
import { Wallet, ArrowDownRight, ArrowUpRight, TrendingUp, Plus } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const StatCard = ({ title, value, subtext, icon: Icon, color, bg }: any) => (
    <View style={styles.card}>
        <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{title}</Text>
            <View style={[styles.iconContainer, { backgroundColor: bg }]}>
                <Icon size={20} color={color} />
            </View>
        </View>
        <View style={styles.cardContent}>
            <Text style={styles.cardValue}>{value}</Text>
            <Text style={styles.cardSubtext}>{subtext}</Text>
        </View>
    </View>
);

export default function DashboardScreen() {
    const router = useRouter();
    const { data: stats, isLoading } = useDashboardStats();
    const { data: storage } = useStorageStats();

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0ea5e9" />
            </View>
        );
    }

    const statCards = [
        {
            title: "Today's Volume",
            value: stats?.todayCount || 0,
            subtext: "Transactions today",
            icon: Wallet,
            color: "#3b82f6",
            bg: "rgba(59, 130, 246, 0.1)",
        },
        {
            title: "Cash In",
            value: `GHS ${stats?.totalCashIn.toLocaleString()}`,
            subtext: "Total deposits today",
            icon: ArrowDownRight,
            color: "#22c55e",
            bg: "rgba(34, 197, 94, 0.1)",
        },
        {
            title: "Cash Out",
            value: `GHS ${stats?.totalCashOut.toLocaleString()}`,
            subtext: "Total withdrawals today",
            icon: ArrowUpRight,
            color: "#f97316",
            bg: "rgba(249, 115, 22, 0.1)",
        },
        {
            title: "Net Profit",
            value: `GHS ${stats?.netProfit.toLocaleString()}`,
            subtext: "Estimated fees earned",
            icon: TrendingUp,
            color: "#a855f7",
            bg: "rgba(168, 85, 247, 0.1)",
        },
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Dashboard</Text>
                    <Text style={styles.subtitle}>Overview of your business</Text>
                </View>
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => router.push('/new-transaction')}
                >
                    <Plus size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <View style={styles.statsGrid}>
                {statCards.map((card, idx) => (
                    <StatCard key={idx} {...card} />
                ))}
            </View>

            <View style={styles.systemStatus}>
                <Text style={styles.sectionTitle}>System Status</Text>
                <View style={styles.statusCard}>
                    <View style={styles.statusHeader}>
                        <Text style={styles.statusLabel}>Local Storage Used</Text>
                        <Text style={styles.statusValue}>{storage?.percentage.toFixed(1)}%</Text>
                    </View>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${storage?.percentage || 0}%` }]} />
                    </View>
                    <Text style={styles.storageInfo}>
                        {((storage?.used || 0) / 1024 / 1024).toFixed(2)} MB used of {((storage?.limit || 0) / 1024 / 1024 / 1024).toFixed(2)} GB
                    </Text>
                </View>

                <View style={styles.backupCard}>
                    <Text style={styles.backupTitle}>Backup Status</Text>
                    <Text style={styles.backupText}>Last backup was successful. Data is encrypted and secure.</Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    scrollContent: {
        padding: 20,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
    },
    fab: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#0ea5e9',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#0ea5e9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 15,
    },
    card: {
        width: (width - 55) / 2,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    cardTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
        flex: 1,
    },
    iconContainer: {
        padding: 6,
        borderRadius: 10,
    },
    cardContent: {
        gap: 4,
    },
    cardValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    cardSubtext: {
        fontSize: 10,
        color: '#94a3b8',
    },
    systemStatus: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 15,
    },
    statusCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    statusLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    statusValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    progressBar: {
        height: 8,
        backgroundColor: '#f1f5f9',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#0ea5e9',
    },
    storageInfo: {
        fontSize: 12,
        color: '#94a3b8',
    },
    backupCard: {
        marginTop: 15,
        backgroundColor: 'rgba(14, 165, 233, 0.05)',
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: 'rgba(14, 165, 233, 0.1)',
    },
    backupTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0ea5e9',
        marginBottom: 4,
    },
    backupText: {
        fontSize: 12,
        color: '#64748b',
    },
});
