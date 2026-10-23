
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

        // Check if the user is logged in
        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        // Check that a file was selected
        if (!file) {
            throw new Error("Please select a file");
        }

        // Only allow PDF files
        if (file.type !== "application/pdf") {
            throw new Error("Only PDF files are allowed");
        }

        // Maximum file size: under 10 MB
        if (file.size >= 10 * 1024 * 1024) {
            throw new Error("File must be smaller than 10 MB");
        }

        // Generate a unique filename
        const fileName = `${crypto.randomUUID()}.pdf`;

        // Create a reference to the user's resume folder
        const storageRef = ref(
            storage,
            `resumes/${currentUser.uid}/${fileName}`
        );

        // Upload the PDF to Firebase Cloud Storage
        await uploadBytes(storageRef, file, {
            contentType: "application/pdf"
        });

        // Retrieve the download URL
        const downloadURL = await getDownloadURL(storageRef);

        // Return resume information
        return {
            name: file.name,
            storagePath: storageRef.fullPath,
            fileURL: downloadURL,
            uploadDate: new Date().toISOString()
        };
    }

    // Save resume metadata to Cloud Firestore
    async saveResumeMetadata(resumeData) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const resumesRef = collection(
            db,
            "users",
            currentUser.uid,
            "resumes"
        );

        const docRef = await addDoc(resumesRef, resumeData);

        return docRef.id;
    }

    // Retrieve all resumes belonging to the logged-in user
    async getResumes() {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const resumesRef = collection(
            db,
            "users",
            currentUser.uid,
            "resumes"
        );

        const snapshot = await getDocs(resumesRef);

        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    // Delete a resume from Cloud Storage and Firestore
    async deleteResume(resumeId) {

        // Check if the user is logged in
        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        // Reference the resume document in Firestore
        const resumeDocRef = doc(
            db,
            "users",
            currentUser.uid,
            "resumes",
            resumeId
        );

        // Retrieve resume information
        const snapshot = await getDoc(resumeDocRef);

        if (!snapshot.exists()) {
            throw new Error("Resume not found");
        }

        const resumeData = snapshot.data();

        // Verify that the PDF belongs to the user's folder
        const expectedPrefix = `resumes/${currentUser.uid}/`;

        if (
            typeof resumeData.storagePath !== "string" ||
            !resumeData.storagePath.startsWith(expectedPrefix)
        ) {
            throw new Error("Invalid resume storage path");
        }

        // Reference the PDF stored in Firebase Cloud Storage
        const storageRef = ref(
            storage,
            resumeData.storagePath
        );

        // Delete the PDF from Cloud Storage
        await deleteObject(storageRef);

        // Delete the resume metadata from Firestore
        await deleteDoc(resumeDocRef);
    }
}
