
import { ApplicationModel } from "../model/ApplicationModel.js";

export const glApplicationModel = new ApplicationModel();

export class ApplicationController {

    view = null;
    model = null;

    constructor() {
        this.model = glApplicationModel;
    }

    setView(view) {
        this.view = view;
    }

    // Save a new application to Firestore
    async onSubmitApplicationForm(application) {
        try {
            await this.model.addApplication(application);

            // Refresh the view after saving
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

    
    async onDeleteApplication(applicationId) {
        try {
            // Delete the application from Firestore
            await this.model.deleteApplication(applicationId);

            // Refresh the table after deletion
            await this.view.render();

        } catch (error) {
            console.error("Error deleting application:", error);
            alert("Failed to delete application: " + error.message);
        }
    }

    
    async onUpdateApplication(applicationId, updatedData) {
        try {
            // Update the application in Firestore
            await this.model.updateApplication(applicationId, updatedData);

            // Refresh the View after updating
            await this.view.render();

            return true;

        } catch (error) {
            console.error("Error updating application:", error);
            alert("Failed to update application: " + error.message);
            return false;
        }
    }


}
