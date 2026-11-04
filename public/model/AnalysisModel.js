
import { db } from "../controller/firebase_core.js";
import { currentUser } from "../controller/firebase_auth.js";

import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export class AnalysisModel {

    // Save a completed Gemini analysis
    async saveAnalysis(data) {

        if (!currentUser) {
            throw new Error("You must be logged in.");
        }

        const analysesRef = collection(
            db,
            "users",
            currentUser.uid,
            "analyses"
        );

        const analysisData = {
            resumeId: data.resumeId,
            resumeName: data.resumeName,

            applicationId: data.applicationId || "",

            // Preserve application information in history
            company: data.company || "",
            position: data.position || "",

            jobDescription: data.jobDescription,

            matchScore: data.matchScore,
            matchingSkills: data.matchingSkills,
            missingSkills: data.missingSkills,
            suggestions: data.suggestions,
            overallFeedback: data.overallFeedback,

            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(
            analysesRef,
            analysisData
        );

        return docRef.id;
    }

    // Retrieve saved analyses, newest first
    async getAnalyses() {

        if (!currentUser) {
            throw new Error("You must be logged in.");
        }

        const analysesRef = collection(
            db,
            "users",
            currentUser.uid,
            "analyses"
        );

        const analysesQuery = query(
            analysesRef,
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(analysesQuery);

        return snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));
    }

    // NEW: Delete one saved analysis
    async deleteAnalysis(analysisId) {

        if (!currentUser) {
            throw new Error("You must be logged in.");
        }

        if (
            typeof analysisId !== "string" ||
            !analysisId.trim() ||
            analysisId.includes("/")
        ) {
            throw new Error("Invalid analysis ID.");
        }

        const analysisRef = doc(
            db,
            "users",
            currentUser.uid,
            "analyses",
            analysisId
        );

        await deleteDoc(analysisRef);
    }
}
