import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    Platform,
    Keyboard,
} from 'react-native';
import { useAuth } from '../hooks/use-auth';
import { User, Shield, Database, Bell, ChevronRight, LogOut } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const SettingsItem = ({ icon: Icon, label, sublabel, onPress, rightElement }: any) => (
    <TouchableOpacity style={styles.item} onPress={onPress} disabled={!onPress}>
        <View style={styles.itemLeft}>
            <View style={styles.iconContainer}>
                <Icon size={20} color="#0ea5e9" />
            </View>
            <View>
                <Text style={styles.itemLabel}>{label}</Text>
                {sublabel && <Text style={styles.itemSublabel}>{sublabel}</Text>}
            </View>
        </View>
        {rightElement || <ChevronRight size={20} color="#cbd5e1" />}
    </TouchableOpacity>
);

export default function SettingsScreen() {
    const { user, updateBusinessName, logout } = useAuth();
    const router = useRouter();
    const [isEditingName, setIsEditingName] = useState(false);
    const [newName, setNewName] = useState(user.data?.businessName || "");

    const handleLogout = async () => {
        console.log('[Settings] Logout button pressed');
        Keyboard.dismiss();

        const performLogout = async () => {
            try {
                console.log('[Settings] Executing logout flow...');
                await logout();
                router.replace('/login');
            } catch (err) {
                console.error('[Settings] Logout failed:', err);
                Alert.alert("Error", "Failed to log out correctly");
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm("Are you sure you want to log out?")) {
                await performLogout();
            }
            return;
        }

        Alert.alert(
            "Logout",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel", onPress: () => console.log('[Settings] Logout cancelled') },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: performLogout
                }
            ]
        );
    };

    const handleUpdateName = async () => {
        try {
            await updateBusinessName.mutateAsync(newName);
            setIsEditingName(false);
            Alert.alert("Success", "Business name updated");
        } catch (err: any) {
            Alert.alert("Error", err.message || "Update failed");
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Settings</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Business Profile</Text>
                <View style={styles.card}>
                    <View style={styles.profileRow}>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileLabel}>Business Name</Text>
                            {isEditingName ? (
                                <TextInput
                                    style={styles.nameInput}
                                    value={newName}
                                    onChangeText={setNewName}
                                    autoFocus
                                />
                            ) : (
                                <Text style={styles.profileValue}>{user.data?.businessName}</Text>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={() => isEditingName ? handleUpdateName() : setIsEditingName(true)}
                            style={styles.editBtn}
                        >
                            {updateBusinessName.isPending ? (
                                <ActivityIndicator size="small" color="#0ea5e9" />
                            ) : (
                                <Text style={styles.editBtnText}>{isEditingName ? 'Save' : 'Edit'}</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.profileRow, { borderTopWidth: 1, borderTopColor: '#f1f5f9', marginTop: 10, paddingTop: 10 }]}>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileLabel}>Email Address</Text>
                            <Text style={styles.profileValue}>{user.data?.email}</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Security & Privacy</Text>
                <View style={styles.card}>
                    <SettingsItem
                        icon={Shield}
                        label="Change PIN"
                        sublabel="Update your security code"
                        onPress={() => { }} // TODO: PIN update modal
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Data Management</Text>
                <View style={styles.card}>
                    <SettingsItem
                        icon={Database}
                        label="Backups"
                        sublabel="Manage your local & cloud backups"
                        onPress={() => router.push('/backups')}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <LogOut size={20} color="#ef4444" />
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.versionText}>MoMo Hub Mobile v1.0.0</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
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
    section: {
        marginTop: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
        marginLeft: 4,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    profileRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    profileInfo: {
        flex: 1,
    },
    profileLabel: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 2,
    },
    profileValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
    },
    nameInput: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
        borderBottomWidth: 1,
        borderBottomColor: '#0ea5e9',
        padding: 0,
        margin: 0,
    },
    editBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
    },
    editBtnText: {
        color: '#0ea5e9',
        fontWeight: 'bold',
        fontSize: 14,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    itemLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
    },
    itemSublabel: {
        fontSize: 12,
        color: '#64748b',
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        borderColor: '#fee2e2',
        gap: 10,
    },
    logoutText: {
        color: '#ef4444',
        fontSize: 16,
        fontWeight: 'bold',
    },
    versionText: {
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: 12,
        marginTop: 30,
        marginBottom: 20,
    },
});
