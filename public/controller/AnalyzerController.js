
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

    // Analyze the resume with Gemini AI
    async analyzeResume(resumeText, jobDescription) {

        return await this.geminiModel.analyzeResume(
            resumeText,
            jobDescription
        );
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

    // NEW: Delete a saved analysis
    async deleteAnalysis(analysisId) {

        return await this.analysisModel.deleteAnalysis(
            analysisId
        );
    }
}
