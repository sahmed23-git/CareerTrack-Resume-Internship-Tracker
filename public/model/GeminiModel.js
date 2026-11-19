
import { app } from "../controller/firebase_core.js";

import {
    getFunctions,
    connectFunctionsEmulator,
    httpsCallable
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-functions.js";

// Connect to Firebase Functions
const functions = getFunctions(app, "us-central1");

// Use local emulator during development
if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
) {
    connectFunctionsEmulator(
        functions,
        "127.0.0.1",
        5001
    );
}

export class GeminiModel {

    async analyzeResume(resumeText, jobDescription) {

        if (!resumeText || !resumeText.trim()) {
            throw new Error(
                "Please extract your resume text first."
            );
        }

        if (!jobDescription || !jobDescription.trim()) {
            throw new Error(
                "Please enter a job description."
            );
        }

        const analyzeResumeFunction = httpsCallable(
            functions,
            "analyzeResume",
            {
                timeout: 180000
            }
        );

        const result = await analyzeResumeFunction({
            resumeText,
            jobDescription
        });

        return result.data;
    }
}
