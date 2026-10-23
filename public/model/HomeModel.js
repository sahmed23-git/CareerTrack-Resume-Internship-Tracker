
import { ApplicationModel } from "./ApplicationModel.js";

export class HomeModel {

    constructor() {
        this.applicationModel = new ApplicationModel();
    }

    // Retrieve applications from Firestore
    async getApplications() {
        return await this.applicationModel.getApplications();
    }

    // Calculate dashboard statistics
    async getDashboardStats() {

        const applications = await this.getApplications();

        const totalApplications = applications.length;

        const applied = applications.filter(
            app => app.status === "Applied"
        ).length;

        const interviews = applications.filter(
            app => app.status === "Interview"
        ).length;

        const offers = applications.filter(
            app => app.status === "Offer"
        ).length;

        const today = new Date().toISOString().split("T")[0];

        const upcomingDeadlines = applications.filter(
            app => app.deadline &&
                   app.deadline >= today &&
                   app.status !== "Rejected" &&
                   app.status !== "Offer"
        );

        upcomingDeadlines.sort(
            (a, b) => a.deadline.localeCompare(b.deadline)
        );

        return {
            totalApplications,
            applied,
            interviews,
            offers,
            upcomingDeadlines
        };
    }

    // Clear locally cached application data on logout
    reset() {
        this.applicationModel.applications = [];
    }
}
