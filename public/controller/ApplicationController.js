
import { ApplicationModel } from "../model/ApplicationModel.js";
import { ResumeModel } from "../model/ResumeModel.js";

export const glApplicationModel = new ApplicationModel();

export class ApplicationController {

    view = null;
    model = null;

    constructor() {
        this.model = glApplicationModel;
        this.resumeModel = new ResumeModel();
    }

    setView(view) {
        this.view = view;
    }

    // Retrieve uploaded resumes
    async getResumes() {
        try {
            return await this.resumeModel.getResumes();

        } catch (error) {
            console.error("Error retrieving resumes:", error);
            throw error;
        }
    }

    // Save a new application to Firestore
    async onSubmitApplicationForm(application) {
        try {
            await this.model.addApplication(application);

            await this.view.render();

        } catch (error) {
            console.error("Error saving application:", error);
            alert("Failed to save application: " + error.message);
        }
    }

    // Retrieve applications from Firestore
    async getApplications() {
        try {
            return await this.model.getApplications();

        } catch (error) {
            console.error("Error retrieving applications:", error);
            throw error;
        }
    }

    // Delete an application
    async onDeleteApplication(applicationId) {
        try {
            await this.model.deleteApplication(applicationId);

            await this.view.render();

        } catch (error) {
            console.error("Error deleting application:", error);
            alert("Failed to delete application: " + error.message);
        }
    }

    // Update an existing application
    async onUpdateApplication(applicationId, updatedData) {
        try {
            await this.model.updateApplication(
                applicationId,
                updatedData
            );

            await this.view.render();

            return true;

        } catch (error) {
            console.error("Error updating application:", error);
            alert("Failed to update application: " + error.message);

            return false;
        }
    }
}
