
import { db, storage } from "../controller/firebase_core.js";
import { currentUser } from "../controller/firebase_auth.js";

import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";

import {
    collection,
    addDoc,
    getDocs,
    doc,
    getDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export class ResumeModel {

    // Upload a PDF resume to Firebase Cloud Storage
    async uploadResume(file) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const userId = currentUser.uid;

        if (!file) {
            throw new Error("Please select a file");
        }

        if (file.type !== "application/pdf") {
            throw new Error("Only PDF files are allowed");
        }

        if (file.size >= 10 * 1024 * 1024) {
            throw new Error("File must be smaller than 10 MB");
        }

        const fileName = `${crypto.randomUUID()}.pdf`;

        const storageRef = ref(
            storage,
            `resumes/${userId}/${fileName}`
        );

        await uploadBytes(storageRef, file, {
            contentType: "application/pdf"
        });

        try {

            const downloadURL = await getDownloadURL(storageRef);

            if (currentUser?.uid !== userId) {
                throw new Error("Authentication changed during upload.");
            }

            return {
                name: file.name,
                storagePath: storageRef.fullPath,
                fileURL: downloadURL,
                uploadDate: new Date().toISOString()
            };

        } catch (error) {

            // Attempt to remove the uploaded file
            await this.cleanupUploadedResume(storageRef.fullPath);

            throw error;
        }
    }

    // Remove an uploaded PDF when an operation fails
    async cleanupUploadedResume(storagePath) {

        if (!currentUser) {
            return false;
        }

        const expectedPrefix = `resumes/${currentUser.uid}/`;

        if (
            typeof storagePath !== "string" ||
            !storagePath.startsWith(expectedPrefix)
        ) {
            return false;
        }

        try {

            await deleteObject(ref(storage, storagePath));

            return true;

        } catch (error) {

            if (error.code === "storage/object-not-found") {
                return true;
            }

            console.error("Resume cleanup failed:", error);

            return false;
        }
    }

    // Save resume metadata to Cloud Firestore
    async saveResumeMetadata(resumeData) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const userId = currentUser.uid;

        if (
            typeof resumeData.storagePath !== "string" ||
            !resumeData.storagePath.startsWith(`resumes/${userId}/`)
        ) {
            throw new Error("Invalid resume storage path");
        }

        const resumesRef = collection(
            db,
            "users",
            userId,
            "resumes"
        );

        const docRef = await addDoc(
            resumesRef,
            resumeData
        );

        return docRef.id;
    }

    // Retrieve resumes belonging to the logged-in user
    async getResumes() {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const userId = currentUser.uid;

        const resumesRef = collection(
            db,
            "users",
            userId,
            "resumes"
        );

        const snapshot = await getDocs(resumesRef);

        return snapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
        }));
    }

    // Delete a resume from Storage and Firestore
    async deleteResume(resumeId) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const userId = currentUser.uid;

        if (
            typeof resumeId !== "string" ||
            !resumeId.trim() ||
            resumeId.includes("/")
        ) {
            throw new Error("Invalid resume ID");
        }

        const resumeDocRef = doc(
            db,
            "users",
            userId,
            "resumes",
            resumeId
        );

        const snapshot = await getDoc(resumeDocRef);

        if (!snapshot.exists()) {
            throw new Error("Resume not found");
        }

        const resumeData = snapshot.data();

        const expectedPrefix = `resumes/${userId}/`;

        if (
            typeof resumeData.storagePath !== "string" ||
            !resumeData.storagePath.startsWith(expectedPrefix)
        ) {
            throw new Error("Invalid resume storage path");
        }

        if (currentUser?.uid !== userId) {
            throw new Error("Authentication changed during deletion.");
        }

        const storageRef = ref(
            storage,
            resumeData.storagePath
        );

        try {

            await deleteObject(storageRef);

        } catch (error) {

            // Allow metadata cleanup if the PDF is already missing
            if (error.code !== "storage/object-not-found") {
                throw error;
            }
        }

        if (currentUser?.uid !== userId) {
            throw new Error("Authentication changed during deletion.");
        }

        // Remove the Firestore metadata
        await deleteDoc(resumeDocRef);
    }
}
