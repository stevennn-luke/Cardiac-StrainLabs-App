import { db, auth } from '../firebaseConfig';
import {
    collection,
    doc,
    setDoc,
    getDoc,
    serverTimestamp,
    addDoc,
    query,
    orderBy,
    getDocs,
    deleteDoc
} from 'firebase/firestore';

class DataService {
    /**
     * Save user profile and analysis results
     * @param {Object} data - The data to save
     * @returns {Promise<{success: boolean, error: string}>}
     */
    async saveAnalysisResult(data) {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }

            const userDocRef = doc(db, 'mobile_users', user.uid);

            // Save profile info to user document
            const profileData = {
                name: data.name,
                dob: data.dob,
                age: data.age,
                gender: data.gender,
                height: data.height,
                weight: data.weight,
                bmi: data.bmi,
                updatedAt: serverTimestamp(),
            };

            await setDoc(userDocRef, profileData, { merge: true });

            // Save analysis attempt to a subcollection
            const analysisData = {
                ...profileData,
                nfatc3: data.nfatc3 || null,
                dm: data.dm || null,
                probnp: data.probnp || null,
                ef: data.ef || null,
                gls: data.gls || null,
                analysis: {
                    risk: data.risk || 'Unknown',
                    probability: data.probability || '0%',
                    recommendation: data.recommendation || '',
                    note: data.note || ''
                },
                timestamp: serverTimestamp(),
            };

            // Add to 'analyses' subcollection
            const analysisRef = collection(userDocRef, 'analyses');
            await addDoc(analysisRef, analysisData);

            return { success: true };
        } catch (error) {
            console.error('Error saving analysis:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get latest user profile
     * @returns {Promise<{success: boolean, data: Object, error: string}>}
     */
    async getUserProfile() {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }

            const userDocRef = doc(db, 'mobile_users', user.uid);
            const docSnap = await getDoc(userDocRef);

            if (docSnap.exists()) {
                return { success: true, data: docSnap.data() };
            } else {
                return { success: true, data: null };
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Get saved analyses history
     * @returns {Promise<{success: boolean, data: Array, error: string}>}
     */
    async getSavedAnalyses() {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }

            const userDocRef = doc(db, 'mobile_users', user.uid);
            const analysesRef = collection(userDocRef, 'analyses');

            const q = query(analysesRef, orderBy('timestamp', 'desc'));
            const querySnapshot = await getDocs(q);

            const analyses = [];
            querySnapshot.forEach((doc) => {
                analyses.push({ id: doc.id, ...doc.data() });
            });

            return { success: true, data: analyses };
        } catch (error) {
            console.error("Error fetching analyses:", error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Save doctor profile details
     * @param {Object} data - The doctor data to save
     * @returns {Promise<{success: boolean, error: string}>}
     */
    async saveDoctorProfile(data) {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }

            const docRef = doc(db, 'doctors', user.uid);

            await setDoc(docRef, {
                ...data,
                updatedAt: serverTimestamp(),
            }, { merge: true });

            return { success: true };
        } catch (error) {
            console.error('Error saving doctor profile:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get doctor profile details
     * @returns {Promise<{success: boolean, data: Object, error: string}>}
     */
    async getDoctorProfile() {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }

            const docRef = doc(db, 'doctors', user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { success: true, data: docSnap.data() };
            } else {
                return { success: true, data: null };
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Delete a saved analysis
     * @param {string} analysisId - The ID of the analysis to delete
     * @returns {Promise<{success: boolean, error: string}>}
     */
    async deleteAnalysis(analysisId) {
        try {
            const user = auth.currentUser;
            if (!user) {
                return { success: false, error: 'User not authenticated' };
            }
            const userDocRef = doc(db, 'mobile_users', user.uid);
            const analysisRef = doc(collection(userDocRef, 'analyses'), analysisId);
            await deleteDoc(analysisRef);
            return { success: true };
        } catch (error) {
            console.error('Error deleting analysis:', error);
            return { success: false, error: error.message };
        }
    }
}

export default new DataService();
