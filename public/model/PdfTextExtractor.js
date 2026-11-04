
import { storage } from "../controller/firebase_core.js";
import { currentUser } from "../controller/firebase_auth.js";

import {
    ref,
    getBytes
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";

import * as pdfjsLib from
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/pdf.mjs";

// Configure PDF.js background worker
pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/pdf.worker.mjs";

export class PdfTextExtractor {

    // Extract text from a previously uploaded resume
    async extractResumeText(resume) {

        if (!currentUser) {
            throw new Error("You must be logged in.");
        }

        if (!resume || !resume.storagePath) {
            throw new Error("Invalid resume selection.");
        }

        // Verify the PDF belongs to the current user's folder
        const expectedPrefix = `resumes/${currentUser.uid}/`;

        if (!resume.storagePath.startsWith(expectedPrefix)) {
            throw new Error("Invalid resume storage path.");
        }

        // Download up to 10 MB from Firebase Storage
        const storageRef = ref(storage, resume.storagePath);

        const pdfData = await getBytes(
            storageRef,
            10 * 1024 * 1024
        );

        // Open the PDF using PDF.js
        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(pdfData)
        });

        const pdf = await loadingTask.promise;

        const pageTexts = [];

        try {
            // Read every page
            for (
                let pageNumber = 1;
                pageNumber <= pdf.numPages;
                pageNumber++
            ) {
                const page = await pdf.getPage(pageNumber);

                const textContent = await page.getTextContent();

                const pageText = textContent.items
                    .filter(item => typeof item.str === "string")
                    .map(item => item.str)
                    .join(" ");

                pageTexts.push(pageText);
            }

            const extractedText = pageTexts.join("\n\n").trim();

            if (!extractedText) {
                throw new Error(
                    "No readable text was found. " +
                    "This PDF may contain scanned images."
                );
            }

            return extractedText;

        } finally {
            await loadingTask.destroy();
        }
    }
}
