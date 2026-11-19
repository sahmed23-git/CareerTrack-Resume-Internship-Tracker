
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

    // Format dates using the user's local timezone
    formatLocalDate(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Calculate application status distribution
    getStatusDistribution(applications) {

        const statuses = [
            "Saved",
            "Applied",
            "Interview",
            "Offer",
            "Rejected"
        ];

        return statuses.map(status => ({
            status: status,

            count: applications.filter(
                app => app.status === status
            ).length
        }));
    }

    // Calculate application activity for the last four weeks
    getWeeklyActivity(applications) {

        const weeklyActivity = [];
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        for (let week = 3; week >= 0; week--) {

            const startDate = new Date(today);
            const endDate = new Date(today);

            startDate.setDate(
                today.getDate() - (week * 7 + 6)
            );

            endDate.setDate(
                today.getDate() - (week * 7)
            );

            const start = this.formatLocalDate(startDate);
            const end = this.formatLocalDate(endDate);

            // Count applications based on application date
            const count = applications.filter(app =>

                app.applicationDate &&
                app.applicationDate >= start &&
                app.applicationDate <= end

            ).length;

            const label = startDate.toLocaleDateString(
                "en-US",
                {
                    month: "short",
                    day: "numeric"
                }
            );

            weeklyActivity.push({
                label: label,
                startDate: start,
                endDate: end,
                count: count
            });
        }

        return weeklyActivity;
    }

    // Validate AI match scores
    isValidMatchScore(score) {

        return (
            typeof score === "number" &&
            Number.isFinite(score) &&
            score >= 0 &&
            score <= 100
        );
    }

    // Calculate AI match score history
    getMatchHistory(analyses) {

        // AnalysisModel retrieves newest analyses first
        const recent = analyses

            .filter(analysis =>
                this.isValidMatchScore(
                    analysis.matchScore
                )
            )

            .slice(0, 10)

            // Display oldest to newest
            .reverse();

        return recent.map((analysis, index) => {

            const date =
                analysis.createdAt?.toDate?.();

            return {
                label: `Analysis ${index + 1}`,

                score: analysis.matchScore,

                company:
                    analysis.company ||
                    "Custom Job Description",

                position:
                    analysis.position || "",

                resumeName:
                    analysis.resumeName ||
                    "Unnamed Resume",

                date: date
                    ? date.toLocaleDateString()
                    : "Unknown Date"
            };
        });
    }

    // Calculate all Dashboard statistics
    async getDashboardStats() {

        // Load application and analysis data simultaneously
        const [applications, analyses] = await Promise.all([
            this.getApplications(),
            this.getAnalyses()
        ]);

        // =========================================
        // APPLICATION STATISTICS
        // =========================================

        const totalApplications = applications.length;

        const saved = applications.filter(
            app => app.status === "Saved"
        ).length;

        const applied = applications.filter(
            app => app.status === "Applied"
        ).length;

        const interviews = applications.filter(
            app => app.status === "Interview"
        ).length;

        const offers = applications.filter(
            app => app.status === "Offer"
        ).length;

        const rejected = applications.filter(
            app => app.status === "Rejected"
        ).length;

        // Applications that have progressed beyond Saved
        const submittedApplications =
            applied + interviews + offers + rejected;

        // Current interview percentage
        const interviewRate =
            submittedApplications > 0

                ? Math.round(
                    (interviews / submittedApplications) * 100
                )

                : 0;

        // Current offer percentage
        const offerRate =
            submittedApplications > 0

                ? Math.round(
                    (offers / submittedApplications) * 100
                )

                : 0;

        // =========================================
        // APPLICATION DEADLINES
        // =========================================

        const today = this.formatLocalDate(
            new Date()
        );

        // Upcoming application deadlines
        const upcomingDeadlines = applications.filter(
            app =>
                app.deadline &&
                app.deadline >= today &&
                app.status !== "Rejected" &&
                app.status !== "Offer"
        );

        upcomingDeadlines.sort(
            (a, b) =>
                a.deadline.localeCompare(b.deadline)
        );

        // Overdue applications that have not been submitted
        const overdueDeadlines = applications.filter(
            app =>
                app.deadline &&
                app.deadline < today &&
                app.status === "Saved"
        );

        overdueDeadlines.sort(
            (a, b) =>
                a.deadline.localeCompare(b.deadline)
        );

        // =========================================
        // APPLICATION CHART DATA
        // =========================================

        const statusDistribution =
            this.getStatusDistribution(applications);

        const weeklyActivity =
            this.getWeeklyActivity(applications);

        // =========================================
        // AI ANALYSIS STATISTICS
        // =========================================

        const totalAnalyses = analyses.length;

        // Only include valid numerical match scores
        const validScores = analyses

            .map(analysis => analysis.matchScore)

            .filter(score =>
                this.isValidMatchScore(score)
            );

        // Average AI match score
        const averageMatch = validScores.length > 0

            ? Math.round(
                validScores.reduce(
                    (sum, score) => sum + score,
                    0
                ) / validScores.length
            )

            : null;

        // Highest AI match score
        const highestMatch = validScores.length > 0

            ? validScores.reduce(
                (highest, score) =>
                    Math.max(highest, score),
                0
            )

            : null;

        // Three most recent saved analyses
        const recentAnalyses = analyses.slice(0, 3);

        // Last 10 valid AI match scores
        const matchHistory =
            this.getMatchHistory(analyses);

        // =========================================
        // RETURN DASHBOARD DATA
        // =========================================

        return {

            // Application statistics
            totalApplications,
            saved,
            applied,
            interviews,
            offers,
            rejected,
            submittedApplications,

            // Application insights
            interviewRate,
            offerRate,

            // Deadline information
            upcomingDeadlines,
            overdueDeadlines,

            // Application chart data
            statusDistribution,
            weeklyActivity,

            // AI statistics
            totalAnalyses,
            averageMatch,
            highestMatch,
            recentAnalyses,
            matchHistory
        };
    }

    // Preserve reset() for Firebase Authentication
    reset() {
        this.applicationModel.applications = [];
    }
}
