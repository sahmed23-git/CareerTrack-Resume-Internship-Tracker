
import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../controller/firebase_auth.js";

export class HomeView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        if (!currentUser) {
            this.parentElement.innerHTML = "<h1>Access Denied</h1>";
            return;
        }

        console.log("HomeView.onMount() called");
    }

    async updateView() {
        console.log("HomeView.updateView() called");

        const viewWrapper = document.createElement("div");

        // Retrieve application and AI statistics from Firestore
        const stats = await this.controller.getDashboardStats();

        // Check whether any valid AI match scores exist
        const averageMatchText =
            stats.averageMatch === null ||
            stats.averageMatch === undefined
                ? "N/A"
                : `${stats.averageMatch}%`;

        viewWrapper.innerHTML = `
            <div class="container mt-4 mb-5">

                <!-- Dashboard Heading -->
                <div class="mb-4">
                    <h2>CareerTrack Dashboard</h2>
                    <p class="text-muted">
                        Track your internship applications,
                        resumes, and AI analysis results.
                    </p>
                </div>

                <!-- Application Statistics -->
                <h4 class="mb-3">Application Overview</h4>

                <div class="row g-3 mb-4">

                    <div class="col-md-3">
                        <div class="card text-bg-primary h-100">
                            <div class="card-body">
                                <h6>Total Applications</h6>
                                <h2>${stats.totalApplications}</h2>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card text-bg-secondary h-100">
                            <div class="card-body">
                                <h6>Applied</h6>
                                <h2>${stats.applied}</h2>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card text-bg-warning h-100">
                            <div class="card-body">
                                <h6>Interviews</h6>
                                <h2>${stats.interviews}</h2>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="card text-bg-success h-100">
                            <div class="card-body">
                                <h6>Offers</h6>
                                <h2>${stats.offers}</h2>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- AI Statistics -->
                <h4 class="mb-3">AI Resume Analysis</h4>

                <div class="row g-3 mb-4">

                    <div class="col-md-6">
                        <div class="card border-primary h-100">
                            <div class="card-body">
                                <h6 class="text-muted">
                                    Total AI Analyses
                                </h6>

                                <h2 id="totalAnalysesCount">
                                    ${stats.totalAnalyses ?? 0}
                                </h2>

                                <p class="small text-muted mb-0">
                                    Saved resume comparisons
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6">
                        <div class="card border-success h-100">
                            <div class="card-body">
                                <h6 class="text-muted">
                                    Average AI Match
                                </h6>

                                <h2 id="averageMatchScore">
                                    ${averageMatchText}
                                </h2>

                                <p class="small text-muted mb-0">
                                    Average estimated compatibility
                                    across saved analyses
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Upcoming Deadlines -->
                <div class="card mb-4">
                    <div class="card-header">
                        <h4 class="mb-0">
                            Upcoming Deadlines
                        </h4>
                    </div>

                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>Company</th>
                                        <th>Position</th>
                                        <th>Deadline</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody id="deadlineTableBody">
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Recent AI Analyses -->
                <div class="card mb-4">
                    <div class="card-header">
                        <h4 class="mb-0">
                            Recent AI Analyses
                        </h4>
                    </div>

                    <div class="card-body">
                        <div id="recentAnalysesList"></div>
                    </div>
                </div>

                <!-- Navigation -->
                <div class="d-flex flex-wrap gap-2 mb-4">

                    <button id="viewApplicationsButton"
                            class="btn btn-primary">
                        View My Applications
                    </button>

                    <button id="openAnalyzerButton"
                            class="btn btn-outline-primary">
                        Open AI Resume Analyzer
                    </button>

                </div>

            </div>
        `;

        // Display upcoming application deadlines
        const tableBody =
            viewWrapper.querySelector("#deadlineTableBody");

        if (
            !Array.isArray(stats.upcomingDeadlines) ||
            stats.upcomingDeadlines.length === 0
        ) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.className = "text-center text-muted";
            cell.textContent = "No upcoming deadlines.";

            row.appendChild(cell);
            tableBody.appendChild(row);

        } else {

            stats.upcomingDeadlines.forEach(app => {

                const row = document.createElement("tr");

                [
                    app.company,
                    app.position,
                    app.deadline,
                    app.status
                ].forEach(value => {

                    const cell = document.createElement("td");

                    // Safe output for user-provided data
                    cell.textContent = value ?? "";

                    row.appendChild(cell);
                });

                tableBody.appendChild(row);
            });
        }

        // Display three most recent AI analyses
        const recentAnalysesList =
            viewWrapper.querySelector("#recentAnalysesList");

        const recentAnalyses =
            Array.isArray(stats.recentAnalyses)
                ? stats.recentAnalyses
                : [];

        if (recentAnalyses.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "text-muted mb-0";
            emptyMessage.textContent =
                "No AI analyses saved yet. Open the AI Resume " +
                "Analyzer to analyze your first resume.";

            recentAnalysesList.appendChild(emptyMessage);

        } else {

            recentAnalyses.forEach(analysis => {

                const item = document.createElement("div");

                item.className =
                    "border rounded p-3 mb-3";

                const layout = document.createElement("div");

                layout.className =
                    "d-flex justify-content-between " +
                    "align-items-center gap-3 flex-wrap";

                const info = document.createElement("div");

                // Use stored company and position for new records
                const company = analysis.company || "";
                const position = analysis.position || "";

                const title = document.createElement("h6");
                title.className = "mb-1";

                title.textContent =
                    company || position
                        ? `${company || "Unknown Company"} - ` +
                          `${position || "Unknown Position"}`
                        : "Custom Job Description";

                const resumeName = document.createElement("p");

                resumeName.className =
                    "text-muted small mb-1";

                resumeName.textContent =
                    `Resume: ${analysis.resumeName || "Unnamed Resume"}`;

                const savedDate = analysis.createdAt?.toDate?.();

                const dateText = document.createElement("p");
                dateText.className =
                    "text-muted small mb-0";

                dateText.textContent = savedDate
                    ? `Analyzed: ${savedDate.toLocaleString()}`
                    : "Analysis date unavailable";

                info.appendChild(title);
                info.appendChild(resumeName);
                info.appendChild(dateText);

                const actions = document.createElement("div");

                actions.className =
                    "d-flex align-items-center gap-2";

                const score = document.createElement("span");

                score.className = "badge bg-primary fs-6";
                score.textContent =
                    `${analysis.matchScore ?? "N/A"}%`;

                const viewButton =
                    document.createElement("button");

                viewButton.type = "button";
                viewButton.textContent = "View in Analyzer";
                viewButton.className =
                    "btn btn-outline-primary btn-sm";

                // Navigate to AI Analyzer via SPA router
                viewButton.onclick = async () => {
                    const { router } = await import(
                        "../controller/app.js"
                    );

                    await router.navigate("/analyzer");
                };

                actions.appendChild(score);
                actions.appendChild(viewButton);

                layout.appendChild(info);
                layout.appendChild(actions);

                item.appendChild(layout);
                recentAnalysesList.appendChild(item);
            });
        }

        return viewWrapper;
    }

    attachEvents() {

        const viewApplicationsButton =
            document.getElementById("viewApplicationsButton");

        const openAnalyzerButton =
            document.getElementById("openAnalyzerButton");

        // Navigate to Applications
        viewApplicationsButton.onclick = async () => {

            const { router } = await import(
                "../controller/app.js"
            );

            await router.navigate("/applications");
        };

        // Navigate to AI Analyzer
        openAnalyzerButton.onclick = async () => {

            const { router } = await import(
                "../controller/app.js"
            );

            await router.navigate("/analyzer");
        };
    }

    async onLeave() {
        console.log("HomeView.onLeave() called");
    }
}
