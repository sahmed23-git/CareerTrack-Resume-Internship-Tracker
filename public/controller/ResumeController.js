
import { ResumeModel } from "../model/ResumeModel.js";

export const glResumeModel = new ResumeModel();

export class ResumeController {

    view = null;
    model = null;

    constructor() {
        this.model = glResumeModel;
    }

    setView(view) {
        this.view = view;
    }

    // Upload resume and save its information
    async onUploadResume(file) {
        try {
            // Upload PDF to Firebase Cloud Storage
            const resumeData = await this.model.uploadResume(file);

            // Save resume metadata to Cloud Firestore
            await this.model.saveResumeMetadata(resumeData);

            // Refresh the Resume Manager
            await this.view.render();

            return true;

        } catch (error) {
            console.error("Error uploading resume:", error);
            alert("Failed to upload resume: " + error.message);
            return false;
        }
    }

    // Retrieve resumes from Firestore
    async getResumes() {
        try {
            return await this.model.getResumes();

        } catch (error) {
            console.error("Error retrieving resumes:", error);
            throw error;
        }
    }

    // Delete resume from Cloud Storage and Firestore
    async onDeleteResume(resumeId) {
        try {
            // Call the Model to delete the resume
            await this.model.deleteResume(resumeId);

            // Refresh the Resume Manager
            await this.view.render();

            return true;

        } catch (error) {
            console.error("Error deleting resume:", error);
            alert("Failed to delete resume: " + error.message);
            return false;
        }
    }
}
