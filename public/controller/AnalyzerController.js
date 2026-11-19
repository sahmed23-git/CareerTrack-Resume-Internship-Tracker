
import { ResumeModel } from "../model/ResumeModel.js";
import { ApplicationModel } from "../model/ApplicationModel.js";
import { PdfTextExtractor } from "../model/PdfTextExtractor.js";
import { GeminiModel } from "../model/GeminiModel.js";
import { AnalysisModel } from "../model/AnalysisModel.js";

export class AnalyzerController {

    constructor() {
        this.view = null;

        this.resumeModel = new ResumeModel();
        this.applicationModel = new ApplicationModel();
        this.pdfTextExtractor = new PdfTextExtractor();
        this.geminiModel = new GeminiModel();
        this.analysisModel = new AnalysisModel();
    }

    setView(view) {
        this.view = view;
    }

    // Retrieve uploaded resumes
    async getResumes() {
        return await this.resumeModel.getResumes();
    }

    // Retrieve saved job applications
    async getApplications() {
        return await this.applicationModel.getApplications();
    }

    // Extract text from an uploaded PDF
    async extractResumeText(resumeId) {

        const resumes = await this.resumeModel.getResumes();

        const selectedResume = resumes.find(
            resume => resume.id === resumeId
        );

        if (!selectedResume) {
            throw new Error("Selected resume was not found.");
        }

        return await this.pdfTextExtractor.extractResumeText(
            selectedResume
        );
    }

    // Analyze a single resume with Gemini AI
    async analyzeResume(resumeText, jobDescription) {

        return await this.geminiModel.analyzeResume(
            resumeText,
            jobDescription
        );
    }

    // =========================================
    // NEW: COMPARE MULTIPLE RESUMES
    // =========================================

    async compareResumes(
        resumeIds,
        jobDescription,
        onProgress = null
    ) {

        // Validate selected resumes
        if (!Array.isArray(resumeIds)) {
            throw new Error("Invalid resume selection.");
        }

        // Prevent duplicate resume selections
        const uniqueIds = [...new Set(resumeIds)];

        if (uniqueIds.length < 2) {
            throw new Error(
                "Please select at least two resumes."
            );
        }

        if (uniqueIds.length > 3) {
            throw new Error(
                "You can compare a maximum of three resumes."
            );
        }

        if (
            typeof jobDescription !== "string" ||
            !jobDescription.trim()
        ) {
            throw new Error(
                "Please provide a job description."
            );
        }

        // Retrieve available resumes once
        const resumes = await this.resumeModel.getResumes();

        // Find selected resume records
        const selectedResumes = uniqueIds.map(resumeId => {

            const resume = resumes.find(
                item => item.id === resumeId
            );

            if (!resume) {
                throw new Error(
                    "One of the selected resumes was not found."
                );
            }

            return resume;
        });

        const results = [];
        const errors = [];

        // Analyze resumes sequentially to avoid
        // sending multiple simultaneous Gemini requests.
        for (
            let index = 0;
            index < selectedResumes.length;
            index++
        ) {

            const resume = selectedResumes[index];

            const resumeName =
                resume.name || "Unnamed Resume";

            try {

                // Notify View about extraction progress
                if (typeof onProgress === "function") {

                    onProgress({
                        current: index + 1,
                        total: selectedResumes.length,
                        resumeName,
                        stage: "extracting"
                    });
                }

                // Extract PDF text
                const resumeText =
                    await this.pdfTextExtractor.extractResumeText(
                        resume
                    );

                if (
                    typeof resumeText !== "string" ||
                    !resumeText.trim()
                ) {
                    throw new Error(
                        "No readable text was found in this resume."
                    );
                }

                // Notify View about analysis progress
                if (typeof onProgress === "function") {

                    onProgress({
                        current: index + 1,
                        total: selectedResumes.length,
                        resumeName,
                        stage: "analyzing"
                    });
                }

                // Analyze the resume using Gemini
                const analysis =
                    await this.analyzeResume(
                        resumeText,
                        jobDescription.trim()
                    );

                // Validate match score
                if (
                    !analysis ||
                    typeof analysis.matchScore !== "number" ||
                    !Number.isFinite(analysis.matchScore) ||
                    analysis.matchScore < 0 ||
                    analysis.matchScore > 100
                ) {
                    throw new Error(
                        "Gemini returned an invalid analysis."
                    );
                }

                // Store successful comparison result
                results.push({

                    resumeId: resume.id,

                    resumeName,

                    matchScore: analysis.matchScore,

                    matchingSkills:
                        Array.isArray(analysis.matchingSkills)
                            ? analysis.matchingSkills
                            : [],

                    missingSkills:
                        Array.isArray(analysis.missingSkills)
                            ? analysis.missingSkills
                            : [],

                    suggestions:
                        Array.isArray(analysis.suggestions)
                            ? analysis.suggestions
                            : [],

                    overallFeedback:
                        analysis.overallFeedback || ""
                });

            } catch (error) {

                console.error(
                    `Failed to analyze ${resumeName}:`,
                    error
                );

                // Continue comparing remaining resumes
                errors.push({
                    resumeId: resume.id,
                    resumeName,
                    message:
                        error?.message ||
                        "An unexpected error occurred."
                });
            }
        }

        // Sort results from highest to lowest match score
        results.sort(
            (a, b) => b.matchScore - a.matchScore
        );

        // Assign rankings, including ties
        const rankedResults = results.map(
            (result, index) => ({

                ...result,

                rank:
                    results.findIndex(
                        item =>
                            item.matchScore === result.matchScore
                    ) + 1
            })
        );

        // Identify highest-scoring resumes
        const highestScore =
            rankedResults.length > 0
                ? rankedResults[0].matchScore
                : null;

        const bestMatches = rankedResults.filter(
            result => result.matchScore === highestScore
        );

        // Calculate average score
        const averageScore =
            rankedResults.length > 0

                ? Math.round(
                    rankedResults.reduce(
                        (sum, result) =>
                            sum + result.matchScore,
                        0
                    ) / rankedResults.length
                )

                : null;

        return {

            results: rankedResults,

            errors,

            highestScore,

            bestMatches,

            averageScore,

            totalSelected: selectedResumes.length,

            successfulAnalyses: rankedResults.length,

            failedAnalyses: errors.length
        };
    }

    // Save completed analysis to Firestore
    async saveAnalysis(analysisData) {

        return await this.analysisModel.saveAnalysis(
            analysisData
        );
    }

    // Retrieve saved analysis history
    async getAnalyses() {

        return await this.analysisModel.getAnalyses();
    }

    // Delete a saved analysis
    async deleteAnalysis(analysisId) {

        return await this.analysisModel.deleteAnalysis(
            analysisId
        );
    }
}
