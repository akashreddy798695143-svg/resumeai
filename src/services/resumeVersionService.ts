import { db, auth } from '../lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, doc } from 'firebase/firestore';

export interface ResumeVersion {
    id?: string;
    resumeText: string;
    analysis: any;
    timestamp: any;
    versionName: string;
}

export async function saveResumeVersion(resumeText: string, analysis: any, versionName: string) {
    if (!auth.currentUser) throw new Error("User not authenticated");
    
    const userResumeCollection = collection(db, 'users', auth.currentUser.uid, 'resumeVersions');
    return await addDoc(userResumeCollection, {
        resumeText,
        analysis,
        versionName,
        timestamp: serverTimestamp()
    });
}

export async function getResumeVersions() {
    if (!auth.currentUser) throw new Error("User not authenticated");
    
    const userResumeCollection = collection(db, 'users', auth.currentUser.uid, 'resumeVersions');
    const q = query(userResumeCollection, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ResumeVersion));
}
