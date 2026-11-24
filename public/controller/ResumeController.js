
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

    // Upload resume and save its metadata
    async onUploadResume(file) {

        let resumeData = null;

        try {

            resumeData = await this.model.uploadResume(file);

            await this.model.saveResumeMetadata(resumeData);

        } catch (error) {

            console.error("Error uploading resume:", error);

            // Attempt cleanup if metadata saving failed
            if (resumeData?.storagePath) {

                const cleaned =
                    await this.model.cleanupUploadedResume(
                        resumeData.storagePath
                    );

                if (!cleaned) {
                    console.warn(
                        "Could not confirm uploaded file cleanup."
                    );
                }
            }

            alert("Failed to upload resume: " + error.message);

            return false;
        }

        // Refresh separately from the upload operation
        try {

            await this.view.render();

        } catch (error) {

            console.error("Error refreshing Resume Manager:", error);

            alert("Resume uploaded. Refresh the page to view it.");
        }

        return true;
    }

    // Retrieve resumes
    async getResumes() {

        try {

            return await this.model.getResumes();

        } catch (error) {

            console.error("Error retrieving resumes:", error);

            throw error;
        }
    }

    // Delete resume from Storage and Firestore
    async onDeleteResume(resumeId) {

        try {

            await this.model.deleteResume(resumeId);

        } catch (error) {

            console.error("Error deleting resume:", error);

            alert("Failed to delete resume: " + error.message);

            return false;
        }

        try {

            await this.view.render();

        } catch (error) {

            console.error("Error refreshing Resume Manager:", error);

            alert("Resume deleted. Refresh the page to update the list.");
        }

        return true;
    }
}
