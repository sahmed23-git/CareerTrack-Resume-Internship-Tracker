
import { db } from "../controller/firebase_core.js";
import { currentUser } from "../controller/firebase_auth.js";

import {
    collection,
    addDoc,
    getDocs,
    doc,
    deleteDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export class ApplicationModel {

    constructor() {
        this.applications = [];
    }

    // Save an application to Firestore
    async addApplication(application) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const applicationsRef = collection(
            db,
            "users",
            currentUser.uid,
            "applications"
        );

        const docRef = await addDoc(applicationsRef, application);

        return docRef.id;
    }

    // Retrieve applications from Firestore
    async getApplications() {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const applicationsRef = collection(
            db,
            "users",
            currentUser.uid,
            "applications"
        );

        const snapshot = await getDocs(applicationsRef);

        this.applications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return this.applications;
    }

    
    async deleteApplication(applicationId) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        const applicationRef = doc(
            db,
            "users",
            currentUser.uid,
            "applications",
            applicationId
        );

        await deleteDoc(applicationRef);
    }

    
    async updateApplication(applicationId, updatedData) {

        if (!currentUser) {
            throw new Error("User is not logged in");
        }

        // Reference the existing application document
        const applicationRef = doc(
            db,
            "users",
            currentUser.uid,
            "applications",
            applicationId
        );

        // Update the application in Firestore
        await updateDoc(applicationRef, updatedData);
    }


}
