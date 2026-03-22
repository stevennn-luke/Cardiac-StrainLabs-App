import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    ActivityIndicator,
    Modal,
    Alert,
} from 'react-native';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium, ZenKakuGothicAntique_700Bold } from '@expo-google-fonts/zen-kaku-gothic-antique';
import { Ionicons } from '@expo/vector-icons';
import DataService from '../services/dataService';

const { width } = Dimensions.get('window');

interface HistoryScreenProps {
    onBack: () => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ onBack }) => {
    const [loading, setLoading] = useState(true);
    const [analyses, setAnalyses] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [fontsLoaded] = useFonts({
        ZenKakuGothicAntique_400Regular,
        ZenKakuGothicAntique_500Medium,
        ZenKakuGothicAntique_700Bold,
    });

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        const result = await DataService.getSavedAnalyses();
        if (result.success && result.data) {
            setAnalyses(result.data);
        }
        setLoading(false);
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'Time Unknown';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            + '  ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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

    const handleDelete = (item: any) => {
        Alert.alert(
            'Delete Record',
            `Remove ${item.name || 'this user'}'s record? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await DataService.deleteAnalysis(item.id);
                        if (result.success) {
                            setAnalyses(prev => prev.filter(a => a.id !== item.id));
                        } else {
                            Alert.alert('Error', result.error || 'Could not delete record.');
                        }
                    },
                },
            ]
        );
    };

    if (!fontsLoaded) return null;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Track Users</Text>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#4A90E2" />
                </View>
            ) : analyses.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="person-outline" size={48} color="rgba(255,255,255,0.3)" />
                    <Text style={styles.emptyText}>No tracked users yet.</Text>
                    <Text style={styles.emptySubText}>Saved analyses will appear here.</Text>
                </View>
            ) : (
                <ScrollView style={styles.listContainer} contentContainerStyle={styles.listContent}>
                    {analyses.map((item, index) => {
                        const risk = item.analysis?.risk || 'Unknown';
                        const riskColor = getRiskColor(risk);
                        const riskBg = getRiskBg(risk);
                        return (
                            <TouchableOpacity
                                key={item.id || index}
                                style={styles.card}
                                onPress={() => setSelectedUser(item)}
                                onLongPress={() => handleDelete(item)}
                                delayLongPress={500}
                                activeOpacity={0.8}
                            >
                                {/* Left accent bar */}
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
                                            <Text style={styles.metaLabel}>Probability</Text>
                                            <Text style={[styles.metaValue, { color: riskColor }]}>{item.analysis?.probability || '—'}</Text>
                                        </View>
                                    </View>

                                    <Text style={styles.cardDate}>{formatDate(item.timestamp)}</Text>
                                </View>

                                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" style={styles.chevron} />
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}

            {/* Detail Modal */}
            <Modal visible={!!selectedUser} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        {selectedUser && (() => {
                            const risk = selectedUser.analysis?.risk || 'Unknown';
                            const riskColor = getRiskColor(risk);
                            return (
                                <>
                                    <View style={styles.modalHeader}>
                                        <Text style={styles.modalTitle}>{selectedUser.name}</Text>
                                        <TouchableOpacity onPress={() => setSelectedUser(null)}>
                                            <Ionicons name="close" size={26} color="#ffffff" />
                                        </TouchableOpacity>
                                    </View>

                                    <ScrollView showsVerticalScrollIndicator={false}>
                                        {/* Risk summary */}
                                        <View style={[styles.riskSummaryBox, { borderColor: riskColor }]}>
                                            <Text style={styles.riskSummaryLabel}>Risk Category</Text>
                                            <Text style={[styles.riskSummaryValue, { color: riskColor }]}>{risk}</Text>
                                            <Text style={styles.riskProbability}>{selectedUser.analysis?.probability}</Text>
                                        </View>

                                        {/* Personal Info */}
                                        <Text style={styles.sectionLabel}>PERSONAL INFO</Text>
                                        <View style={styles.detailCard}>
                                            {renderDetailRow('Age', selectedUser.age)}
                                            {renderDetailRow('Gender', selectedUser.gender)}
                                            {renderDetailRow('Date of Birth', selectedUser.dob)}
                                            {renderDetailRow('Height', selectedUser.height ? `${selectedUser.height} cm` : null)}
                                            {renderDetailRow('Weight', selectedUser.weight ? `${selectedUser.weight} kg` : null)}
                                            {renderDetailRow('BMI', selectedUser.bmi)}
                                        </View>

                                        {/* Clinical Data */}
                                        <Text style={styles.sectionLabel}>CLINICAL DATA</Text>
                                        <View style={styles.detailCard}>
                                            {renderDetailRow('Ejection Fraction', selectedUser.ef ? `${selectedUser.ef}%` : null)}
                                            {renderDetailRow('GLS', selectedUser.gls ? `${selectedUser.gls}%` : null)}
                                            {renderDetailRow('proBNP', selectedUser.probnp ? `${selectedUser.probnp} pg/mL` : null)}
                                            {renderDetailRow('NFATc3', selectedUser.nfatc3)}
                                            {renderDetailRow('Diabetes', selectedUser.dm === 1 ? 'Yes' : selectedUser.dm === 0 ? 'No' : null)}
                                        </View>

                                        {/* Recommendation */}
                                        {selectedUser.analysis?.recommendation && (
                                            <>
                                                <Text style={styles.sectionLabel}>RECOMMENDATION</Text>
                                                <View style={styles.detailCard}>
                                                    <Text style={styles.recommendationText}>{selectedUser.analysis.recommendation}</Text>
                                                </View>
                                            </>
                                        )}

                                        {selectedUser.analysis?.note && (
                                            <Text style={styles.noteText}>{selectedUser.analysis.note}</Text>
                                        )}

                                        <Text style={styles.timestampText}>Recorded: {formatDate(selectedUser.timestamp)}</Text>
                                    </ScrollView>
                                </>
                            );
                        })()}
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const renderDetailRow = (label: string, value: any) => {
    if (value === null || value === undefined || value === '') return null;
    return (
        <View style={styles.detailRow} key={label}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{String(value)}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backButton: {
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 26,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    emptyText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 18,
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    emptySubText: {
        color: 'rgba(255, 255, 255, 0.35)',
        fontSize: 14,
        fontFamily: 'ZenKakuGothicAntique_400Regular',
    },
    listContainer: {
        flex: 1,
        paddingHorizontal: 20,
    },
    listContent: {
        paddingBottom: 40,
        paddingTop: 8,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.07)',
        borderRadius: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
    },
    accentBar: {
        width: 4,
        alignSelf: 'stretch',
    },
    cardContent: {
        flex: 1,
        padding: 16,
    },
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
        marginBottom: 10,
    },
    metaItem: {
        flex: 1,
    },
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
    cardDate: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.35)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
    },
    chevron: {
        marginRight: 12,
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#1a2236',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_700Bold',
    },
    riskSummaryBox: {
        borderWidth: 1.5,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 24,
    },
    riskSummaryLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        letterSpacing: 1,
        marginBottom: 6,
    },
    riskSummaryValue: {
        fontSize: 28,
        fontFamily: 'ZenKakuGothicAntique_700Bold',
        marginBottom: 4,
    },
    riskProbability: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.6)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
    },
    sectionLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.4)',
        fontFamily: 'ZenKakuGothicAntique_500Medium',
        letterSpacing: 1.5,
        marginBottom: 8,
        marginLeft: 4,
    },
    detailCard: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 14,
        padding: 16,
        marginBottom: 20,
        gap: 10,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.5)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
    },
    detailValue: {
        fontSize: 14,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_500Medium',
    },
    recommendationText: {
        fontSize: 15,
        color: '#ffffff',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        lineHeight: 22,
    },
    noteText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.4)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        fontStyle: 'italic',
        textAlign: 'center',
        marginBottom: 12,
    },
    timestampText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.3)',
        fontFamily: 'ZenKakuGothicAntique_400Regular',
        textAlign: 'center',
        marginBottom: 30,
    },
});

export default HistoryScreen;
