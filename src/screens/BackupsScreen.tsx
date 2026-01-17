import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useBackups } from '../hooks/use-backups';
import { Database, Cloud, RotateCcw, ShieldCheck, HardDrive } from 'lucide-react-native';
import { format } from 'date-fns';

const safeFormatDate = (dateString: string) => {
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Date Unknown';

        // Ghana Time is GMT (UTC+0)
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'UTC'
        }).format(date) + ' GMT';
    } catch {
        return 'Date Unknown';
    }
};

const BackupItem = ({ backup, onRestore }: any) => (
    <View style={styles.card}>
        <View style={styles.iconContainer}>
            <Database size={20} color="#64748b" />
        </View>
        <View style={styles.info}>
            <Text style={styles.name}>{backup.name}</Text>
            <View style={styles.meta}>
                <Text style={styles.metaText}>{(backup.size / 1024).toFixed(1)} KB</Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.metaText}>
                    {safeFormatDate(backup.created_at)}
                </Text>
            </View>
        </View>
        <TouchableOpacity onPress={() => onRestore(backup.id)} style={styles.restoreBtn}>
            <RotateCcw size={16} color="#0ea5e9" />
            <Text style={styles.restoreText}>Restore</Text>
        </TouchableOpacity>
    </View>
);

export default function BackupsScreen() {
    const { backups, createBackup, restoreBackup } = useBackups();

    const handleCreate = async () => {
        try {
            await createBackup.mutateAsync();
            Alert.alert("Success", "Backup created successfully");
        } catch (err) {
            Alert.alert("Error", "Backup creation failed");
        }
    };

    const handleRestore = (id: string) => {
        Alert.alert(
            "Restore System",
            "Are you sure? This will overwrite your current data with the selected backup.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Restore",
                    onPress: async () => {
                        try {
                            await restoreBackup.mutateAsync(id);
                            Alert.alert("Success", "System restored successfully");
                        } catch (err) {
                            Alert.alert("Error", "Restore failed");
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Backups</Text>
                <Text style={styles.subtitle}>Secure cloud storage for your data</Text>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <ShieldCheck size={20} color="#0ea5e9" />
                    <Text style={styles.statLabel}>Encrypted</Text>
                </View>
                <View style={styles.statCard}>
                    <Cloud size={20} color="#8b5cf6" />
                    <Text style={styles.statLabel}>Cloud Sync</Text>
                </View>
                <TouchableOpacity style={[styles.statCard, styles.createCard]} onPress={handleCreate}>
                    {createBackup.isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Database size={20} color="#fff" />
                    )}
                    <Text style={[styles.statLabel, { color: '#fff' }]}>New Backup</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.listTitle}>History</Text>

            {backups.isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0ea5e9" />
                </View>
            ) : (
                <FlatList
                    data={Array.isArray(backups.data) ? backups.data.filter(b => !isNaN(new Date(b.created_at).getTime())) : []}
                    keyExtractor={(item, index) => item.id || index.toString()}
                    renderItem={({ item }) => (
                        <BackupItem backup={item} onRestore={handleRestore} />
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No backups found</Text>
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
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 10,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        gap: 6,
    },
    createCard: {
        backgroundColor: '#0ea5e9',
        borderColor: '#0ea5e9',
    },
    statLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#64748b',
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        paddingHorizontal: 20,
        marginBottom: 10,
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
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 2,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaText: {
        fontSize: 11,
        color: '#94a3b8',
    },
    dot: {
        marginHorizontal: 4,
        color: '#cbd5e1',
    },
    restoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4,
    },
    restoreText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#0ea5e9',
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
        fontSize: 14,
    },
});
