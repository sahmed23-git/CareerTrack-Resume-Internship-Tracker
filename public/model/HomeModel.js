
import { ApplicationModel } from "./ApplicationModel.js";
import { AnalysisModel } from "./AnalysisModel.js";

export class HomeModel {

    constructor() {
        this.applicationModel = new ApplicationModel();
        this.analysisModel = new AnalysisModel();
    }

    // Retrieve applications from Firestore
    async getApplications() {
        return await this.applicationModel.getApplications();
    }

    // Retrieve saved Gemini analyses
    async getAnalyses() {
        return await this.analysisModel.getAnalyses();
    }

    // Calculate Dashboard statistics
    async getDashboardStats() {

        // Load application and analysis data simultaneously
        const [applications, analyses] = await Promise.all([
            this.getApplications(),
            this.getAnalyses()
        ]);

        // Application statistics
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

        // Upcoming application deadlines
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

        // NEW: AI Analysis statistics
        const totalAnalyses = analyses.length;

        // Only include valid numerical match scores
        const validScores = analyses
            .map(analysis => analysis.matchScore)
            .filter(score =>
                typeof score === "number" &&
                Number.isFinite(score) &&
                score >= 0 &&
                score <= 100
            );

        const averageMatch = validScores.length > 0
            ? Math.round(
                validScores.reduce(
                    (sum, score) => sum + score,
                    0
                ) / validScores.length
            )
            : null;

        // AnalysisModel already sorts by createdAt descending
        const recentAnalyses = analyses.slice(0, 3);

        return {
            // Existing application statistics
            totalApplications,
            applied,
            interviews,
            offers,
            upcomingDeadlines,

            // NEW: AI statistics
            totalAnalyses,
            averageMatch,
            recentAnalyses
        };
    }

    // Preserve reset() for Firebase Authentication
    reset() {
        this.applicationModel.applications = [];
    }
}
