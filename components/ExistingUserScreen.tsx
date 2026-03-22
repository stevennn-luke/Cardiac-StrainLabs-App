import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium, ZenKakuGothicAntique_700Bold } from '@expo-google-fonts/zen-kaku-gothic-antique';
import { Ionicons } from '@expo/vector-icons';
import DataService from '../services/dataService';

interface ExistingUserScreenProps {
    onBack: () => void;
    onSelectUser: (userData: any) => void;
}

const ExistingUserScreen: React.FC<ExistingUserScreenProps> = ({ onBack, onSelectUser }) => {
    const [loading, setLoading] = useState(true);
    const [analyses, setAnalyses] = useState<any[]>([]);
    const [fontsLoaded] = useFonts({
        ZenKakuGothicAntique_400Regular,
        ZenKakuGothicAntique_500Medium,
        ZenKakuGothicAntique_700Bold,
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        const result = await DataService.getSavedAnalyses();
        if (result.success && result.data) {
            // Deduplicate by name — keep the most recent entry per user
            const seen = new Map<string, any>();
            for (const item of result.data) {
                const key = (item.name || '').trim().toLowerCase();
                if (!seen.has(key)) {
                    seen.set(key, item);
                }
            }
            setAnalyses(Array.from(seen.values()));
        }
        setLoading(false);
    };

    const getRiskColor = (risk: string) => {
        if (risk === 'High Risk') return '#FF6B6B';
        if (risk === 'Moderate Risk') return '#FFC107';
        return '#4CAF50';
    };

    const getRiskBg = (risk: string) => {
        if (risk === 'High Risk') return 'rgba(255, 107, 107, 0.15)';
        if (risk === 'Moderate Risk') return 'rgba(255, 193, 7, 0.15)';
        return 'rgba(76, 175, 80, 0.15)';
    };

    if (!fontsLoaded) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select User</Text>
            </View>
            <Text style={styles.subtitle}>Tap a user to load their details into the form</Text>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#4A90E2" />
                </View>
            ) : analyses.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="person-outline" size={48} color="rgba(255,255,255,0.3)" />
                    <Text style={styles.emptyText}>No saved users found.</Text>
                    <Text style={styles.emptySubText}>Save a user first from the form.</Text>
                </View>
            ) : (
                <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 40 }}>
                    {analyses.map((item, index) => {
                        const risk = item.analysis?.risk || 'Unknown';
                        const riskColor = getRiskColor(risk);
                        const riskBg = getRiskBg(risk);
                        return (
                            <TouchableOpacity
                                key={item.id || index}
                                style={styles.card}
                                onPress={() => onSelectUser(item)}
                                activeOpacity={0.75}
                            >
                                <View style={[styles.accentBar, { backgroundColor: riskColor }]} />
                                <View style={styles.cardContent}>
                                    <View style={styles.cardTop}>
                                        <Text style={styles.userName}>{item.name || 'Unknown'}</Text>
                                        <View style={[styles.riskBadge, { backgroundColor: riskBg }]}>
                                            <Text style={[styles.riskBadgeText, { color: riskColor }]}>{risk}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.cardMeta}>
                                        <View style={styles.metaItem}>
                                            <Text style={styles.metaLabel}>Age</Text>
                                            <Text style={styles.metaValue}>{item.age || '—'}</Text>
                                        </View>
                                        <View style={styles.metaDivider} />
                                        <View style={styles.metaItem}>
                                            <Text style={styles.metaLabel}>Gender</Text>
                                            <Text style={styles.metaValue}>{item.gender || '—'}</Text>
                                        </View>
                                        <View style={styles.metaDivider} />
                                        <View style={styles.metaItem}>
                                            <Text style={styles.metaLabel}>BMI</Text>
                                            <Text style={styles.metaValue}>{item.bmi || '—'}</Text>
                                        </View>
                                    </View>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" style={{ marginRight: 12 }} />
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
    backButton: { marginRight: 12 },
    headerTitle: {
        fontSize: 26,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    subtitle: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.45)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    emptyText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 18,
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    emptySubText: {
        color: 'rgba(255,255,255,0.35)',
        fontSize: 14,
        fontFamily: 'ZenKakuGothicAntique_400Regular',
    },
    list: { flex: 1, paddingHorizontal: 20 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.07)',
        borderRadius: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
    },
    accentBar: { width: 4, alignSelf: 'stretch' },
    cardContent: { flex: 1, padding: 16 },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    userName: {
        fontSize: 18,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_700Bold',
    },
    riskBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    riskBadgeText: {
        fontSize: 12,
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    cardMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaItem: { flex: 1 },
    metaLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.45)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        marginBottom: 2,
        letterSpacing: 0.5,
    },
    metaValue: {
        fontSize: 15,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    metaDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginHorizontal: 12,
    },
});

export default ExistingUserScreen;
