
import { AbstractView } from "./AbstractView.js";
import { currentUser } from "../controller/firebase_auth.js";

export class HomeView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
        this.stats = null;
    }

    async onMount() {
        if (!currentUser) {
            this.parentElement.innerHTML = "<h1>Access Denied</h1>";
            return;
        }

        console.log("HomeView.onMount() called");
    }

    // Format percentage values
    formatPercentage(value) {
        return typeof value === "number" &&
               Number.isFinite(value)
            ? `${value}%`
            : "N/A";
    }

    async updateView() {

        const viewWrapper = document.createElement("div");

        if (!currentUser) {
            viewWrapper.textContent = "Access Denied";
            return viewWrapper;
        }

        // Retrieve dashboard statistics
        const stats = await this.controller.getDashboardStats();

        this.stats = stats;

        const averageMatch =
            this.formatPercentage(stats.averageMatch);

        const highestMatch =
            this.formatPercentage(stats.highestMatch);

        viewWrapper.innerHTML = `
            <div class="container mt-4 mb-5">

                <!-- Dashboard Header -->
                <div class="d-flex justify-content-between
                            align-items-center flex-wrap gap-3 mb-4">

                    <div>
                        <h2>CareerTrack Dashboard</h2>

                        <p class="text-muted mb-0">
                            Monitor your career progress,
                            applications, and AI resume insights.
                        </p>
                    </div>

                    <button id="viewApplicationsButton"
                            class="btn btn-primary">
                        View My Applications
                    </button>

                </div>

                <!-- Application Overview -->
                <h4 class="mb-3">Application Overview</h4>

                <div id="applicationStatsCards"
                     class="row g-3 mb-4">
                </div>

                <!-- Application Analytics -->
                <h4 class="mb-3">Application Analytics</h4>

                <div class="row g-3 mb-4">

                    <!-- Status Distribution -->
                    <div class="col-lg-6">

                        <div class="card shadow-sm h-100">

                            <div class="card-header bg-transparent">
                                <h5 class="mb-0">
                                    Application Status Distribution
                                </h5>
                            </div>

                            <div class="card-body">

                                <canvas id="statusChart"
                                        width="500"
                                        height="280"
                                        class="w-100"
                                        role="img"
                                        aria-label="Application status distribution">
                                </canvas>

                                <div id="statusChartLegend"
                                     class="mt-3">
                                </div>

                            </div>
                        </div>
                    </div>

                    <!-- Weekly Activity -->
                    <div class="col-lg-6">

                        <div class="card shadow-sm h-100">

                            <div class="card-header bg-transparent">
                                <h5 class="mb-0">
                                    Weekly Application Activity
                                </h5>
                            </div>

                            <div class="card-body">

                                <p class="small text-muted">
                                    Applications submitted during
                                    the last four weeks.
                                </p>

                                <canvas id="weeklyActivityChart"
                                        width="500"
                                        height="300"
                                        class="w-100"
                                        role="img"
                                        aria-label="Weekly application activity">
                                </canvas>

                                <div id="weeklyActivitySummary"
                                     class="small text-muted text-center">
                                </div>

                            </div>
                        </div>
                    </div>

                </div>

                <!-- Application Insights -->
                <div class="row g-3 mb-4">

                    <div class="col-md-6">

                        <div class="card shadow-sm h-100">

                            <div class="card-body">

                                <h6 class="text-muted">
                                    Current Interview Share
                                </h6>

                                <h2 class="text-primary">
                                    ${stats.submittedApplications > 0
                                        ? this.formatPercentage(stats.interviewRate)
                                        : "N/A"}
                                </h2>

                                <div id="interviewProgress"></div>

                                <p class="small text-muted mt-2 mb-0">
                                    Submitted applications currently
                                    in the interview stage.
                                </p>

                            </div>
                        </div>
                    </div>

                    <div class="col-md-6">

                        <div class="card shadow-sm h-100">

                            <div class="card-body">

                                <h6 class="text-muted">
                                    Current Offer Share
                                </h6>

                                <h2 class="text-success">
                                    ${stats.submittedApplications > 0
                                        ? this.formatPercentage(stats.offerRate)
                                        : "N/A"}
                                </h2>

                                <div id="offerProgress"></div>

                                <p class="small text-muted mt-2 mb-0">
                                    Submitted applications currently
                                    in the offer stage.
                                </p>

                            </div>
                        </div>
                    </div>

                </div>

                <!-- AI Analytics Header -->
                <div class="d-flex justify-content-between
                            align-items-center flex-wrap gap-2 mb-3">

                    <h4 class="mb-0">AI Resume Insights</h4>

                    <button id="openAnalyzerButton"
                            class="btn btn-outline-primary">
                        Open AI Resume Analyzer
                    </button>

                </div>

                <!-- AI Statistics -->
                <div class="row g-3 mb-4">

                    <div class="col-md-4">

                        <div class="card shadow-sm h-100">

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

                    <div class="col-md-4">

                        <div class="card shadow-sm h-100">

                            <div class="card-body">

                                <h6 class="text-muted">
                                    Average AI Match
                                </h6>

                                <h2 id="averageMatchScore"
                                    class="text-primary">
                                    ${averageMatch}
                                </h2>

                                <p class="small text-muted mb-0">
                                    Average estimated compatibility
                                </p>

                            </div>
                        </div>
                    </div>

                    <div class="col-md-4">

                        <div class="card shadow-sm h-100">

                            <div class="card-body">

                                <h6 class="text-muted">
                                    Highest AI Match
                                </h6>

                                <h2 class="text-success">
                                    ${highestMatch}
                                </h2>

                                <p class="small text-muted mb-0">
                                    Highest recorded match estimate
                                </p>

                            </div>
                        </div>
                    </div>

                </div>

                <!-- AI Match Score History -->
                <div class="card shadow-sm mb-4">

                    <div class="card-header bg-transparent">

                        <h5 class="mb-0">
                            AI Match Score History
                        </h5>

                    </div>

                    <div class="card-body">

                        <p class="text-muted small">
                            Estimated compatibility scores
                            from your last 10 valid analyses.
                        </p>

                        <canvas id="matchHistoryChart"
                                width="800"
                                height="320"
                                class="w-100"
                                role="img"
                                aria-label="AI match score history">
                        </canvas>

                        <div id="matchHistoryDetails"
                             class="mt-3">
                        </div>

                        <p class="text-muted small mb-0 mt-3">
                            Scores are AI-generated estimates.
                            Different job descriptions may produce
                            different scores.
                        </p>

                    </div>
                </div>

                <!-- Overdue Deadline Alerts -->
                <div id="overdueDeadlineSection"
                     class="d-none mb-4">

                    <div class="card border-danger">

                        <div class="card-header bg-danger text-white">

                            <h5 class="mb-0">
                                Overdue Application Deadlines
                            </h5>

                        </div>

                        <div class="card-body">

                            <p class="text-muted">
                                These saved applications have
                                passed their recorded deadlines.
                            </p>

                            <div id="overdueDeadlineList"></div>

                        </div>
                    </div>

                </div>

                <!-- Upcoming Deadlines -->
                <div class="card shadow-sm mb-4">

                    <div class="card-header bg-transparent">

                        <h5 class="mb-0">
                            Upcoming Deadlines
                        </h5>

                    </div>

                    <div class="card-body">

                        <div class="table-responsive">

                            <table class="table table-striped
                                          table-hover align-middle">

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
                <div class="card shadow-sm mb-4">

                    <div class="card-header bg-transparent">

                        <h5 class="mb-0">
                            Recent AI Analyses
                        </h5>

                    </div>

                    <div class="card-body">

                        <div id="recentAnalysesList"></div>

                    </div>
                </div>

            </div>
        `;

        // Display Dashboard components
        this.renderStatisticsCards(
            viewWrapper,
            stats
        );

        this.renderStatusLegend(
            viewWrapper,
            stats.statusDistribution || []
        );

        this.renderProgress(
            viewWrapper.querySelector("#interviewProgress"),
            stats.interviewRate,
            "bg-primary",
            "Current interview share"
        );

        this.renderProgress(
            viewWrapper.querySelector("#offerProgress"),
            stats.offerRate,
            "bg-success",
            "Current offer share"
        );

        this.renderUpcomingDeadlines(
            viewWrapper,
            stats.upcomingDeadlines || []
        );

        this.renderOverdueDeadlines(
            viewWrapper,
            stats.overdueDeadlines || []
        );

        this.renderRecentAnalyses(
            viewWrapper,
            stats.recentAnalyses || []
        );

        this.renderMatchHistoryDetails(
            viewWrapper,
            stats.matchHistory || []
        );

        return viewWrapper;
    }

    // =========================================
    // APPLICATION STATISTICS CARDS
    // =========================================

    renderStatisticsCards(container, stats) {

        const cardsContainer =
            container.querySelector("#applicationStatsCards");

        const cards = [

            {
                label: "Total Applications",
                value: stats.totalApplications,
                color: "text-bg-dark"
            },

            {
                label: "Saved",
                value: stats.saved,
                color: "text-bg-secondary"
            },

            {
                label: "Applied",
                value: stats.applied,
                color: "text-bg-primary"
            },

            {
                label: "Interviews",
                value: stats.interviews,
                color: "text-bg-warning"
            },

            {
                label: "Offers",
                value: stats.offers,
                color: "text-bg-success"
            },

            {
                label: "Rejected",
                value: stats.rejected,
                color: "text-bg-danger"
            }
        ];

        cards.forEach(item => {

            const column = document.createElement("div");

            column.className =
                "col-6 col-md-4 col-xl-2";

            const card = document.createElement("div");

            card.className =
                `card ${item.color} shadow-sm h-100`;

            const body = document.createElement("div");

            body.className = "card-body";

            const label = document.createElement("h6");

            label.textContent = item.label;

            const value = document.createElement("h2");

            value.className = "mb-0";

            value.textContent = item.value ?? 0;

            body.appendChild(label);
            body.appendChild(value);

            card.appendChild(body);

            column.appendChild(card);

            cardsContainer.appendChild(column);
        });
    }

    // =========================================
    // STATUS CHART COLORS
    // =========================================

    getStatusColor(status) {

        const colors = {
            Saved: "#6c757d",
            Applied: "#0d6efd",
            Interview: "#ffc107",
            Offer: "#198754",
            Rejected: "#dc3545"
        };

        return colors[status] || "#adb5bd";
    }

    getStatusBadgeClass(status) {

        const classes = {
            Saved: "text-bg-secondary",
            Applied: "text-bg-primary",
            Interview: "text-bg-warning",
            Offer: "text-bg-success",
            Rejected: "text-bg-danger"
        };

        return classes[status] || "text-bg-secondary";
    }

    // =========================================
    // APPLICATION STATUS DOUGHNUT CHART
    // =========================================

    drawStatusChart(canvas, data) {

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        const total = data.reduce(
            (sum, item) => sum + item.count,
            0
        );

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const radius = 100;
        const thickness = 36;

        if (total === 0) {

            ctx.beginPath();

            ctx.arc(
                centerX,
                centerY,
                radius,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = "#dee2e6";
            ctx.lineWidth = thickness;

            ctx.stroke();

        } else {

            let startAngle = -Math.PI / 2;

            data.forEach(item => {

                if (item.count === 0) return;

                const angle =
                    (item.count / total) *
                    Math.PI * 2;

                ctx.beginPath();

                ctx.arc(
                    centerX,
                    centerY,
                    radius,
                    startAngle,
                    startAngle + angle
                );

                ctx.strokeStyle =
                    this.getStatusColor(item.status);

                ctx.lineWidth = thickness;

                ctx.stroke();

                startAngle += angle;
            });
        }

        // Center label
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#212529";
        ctx.font = "bold 40px Arial";

        ctx.fillText(
            String(total),
            centerX,
            centerY - 10
        );

        ctx.fillStyle = "#6c757d";
        ctx.font = "15px Arial";

        ctx.fillText(
            "Applications",
            centerX,
            centerY + 25
        );
    }

    // =========================================
    // STATUS CHART LEGEND
    // =========================================

    renderStatusLegend(container, data) {

        const legend =
            container.querySelector("#statusChartLegend");

        const total = data.reduce(
            (sum, item) => sum + item.count,
            0
        );

        data.forEach(item => {

            const row = document.createElement("div");

            row.className =
                "d-flex justify-content-between " +
                "align-items-center py-2 border-bottom";

            const badge = document.createElement("span");

            badge.className =
                `badge ${this.getStatusBadgeClass(item.status)}`;

            badge.textContent = item.status;

            const value = document.createElement("span");

            const percentage = total > 0

                ? Math.round(
                    item.count / total * 100
                )

                : 0;

            value.textContent =
                `${item.count} (${percentage}%)`;

            row.appendChild(badge);
            row.appendChild(value);

            legend.appendChild(row);
        });
    }

    // =========================================
    // WEEKLY ACTIVITY BAR CHART
    // =========================================

    drawWeeklyActivityChart(canvas, data) {

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        if (data.length === 0) {

            this.drawEmptyChart(
                canvas,
                "No application activity available."
            );

            return;
        }

        const padding = {
            top: 30,
            bottom: 45,
            left: 45,
            right: 20
        };

        const width =
            canvas.width -
            padding.left -
            padding.right;

        const height =
            canvas.height -
            padding.top -
            padding.bottom;

        const maxValue = Math.max(
            4,
            ...data.map(item => item.count)
        );

        const tickStep = Math.ceil(maxValue / 4);
        const chartMax = tickStep * 4;

        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {

            const y =
                padding.top + height -
                (i / 4) * height;

            ctx.beginPath();

            ctx.moveTo(
                padding.left,
                y
            );

            ctx.lineTo(
                canvas.width - padding.right,
                y
            );

            ctx.strokeStyle = "#dee2e6";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.font = "12px Arial";
            ctx.fillStyle = "#6c757d";

            ctx.textAlign = "right";
            ctx.textBaseline = "middle";

            ctx.fillText(
                String(i * tickStep),
                padding.left - 10,
                y
            );
        }

        const spacing = width / data.length;
        const barWidth = spacing * 0.55;

        data.forEach((item, index) => {

            const barHeight =
                item.count / chartMax * height;

            const x =
                padding.left +
                index * spacing +
                (spacing - barWidth) / 2;

            const y =
                padding.top + height -
                barHeight;

            // Bar
            ctx.fillStyle = "#0d6efd";

            ctx.fillRect(
                x,
                y,
                barWidth,
                barHeight
            );

            // Count
            ctx.font = "bold 14px Arial";
            ctx.fillStyle = "#212529";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";

            ctx.fillText(
                String(item.count),
                x + barWidth / 2,
                y - 7
            );

            // Week label
            ctx.font = "12px Arial";
            ctx.fillStyle = "#6c757d";
            ctx.textBaseline = "top";

            ctx.fillText(
                item.label,
                x + barWidth / 2,
                padding.top + height + 12
            );
        });
    }

    // =========================================
    // AI MATCH HISTORY LINE CHART
    // =========================================

    drawMatchHistoryChart(canvas, data) {

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        if (data.length === 0) {

            this.drawEmptyChart(
                canvas,
                "No AI analyses saved yet."
            );

            return;
        }

        const padding = {
            top: 35,
            bottom: 45,
            left: 55,
            right: 30
        };

        const width =
            canvas.width -
            padding.left -
            padding.right;

        const height =
            canvas.height -
            padding.top -
            padding.bottom;

        // Percentage grid
        for (let value = 0; value <= 100; value += 25) {

            const y =
                padding.top + height -
                value / 100 * height;

            ctx.beginPath();

            ctx.moveTo(
                padding.left,
                y
            );

            ctx.lineTo(
                canvas.width - padding.right,
                y
            );

            ctx.strokeStyle = "#dee2e6";
            ctx.lineWidth = 1;

            ctx.stroke();

            ctx.font = "13px Arial";
            ctx.fillStyle = "#6c757d";

            ctx.textAlign = "right";
            ctx.textBaseline = "middle";

            ctx.fillText(
                `${value}%`,
                padding.left - 10,
                y
            );
        }

        const spacing = width / data.length;

        const points = data.map((item, index) => ({

            x:
                padding.left +
                spacing / 2 +
                index * spacing,

            y:
                padding.top + height -
                item.score / 100 * height,

            score: item.score,

            label: item.label
        }));

        // Draw connecting line
        if (points.length > 1) {

            ctx.beginPath();

            points.forEach((point, index) => {

                if (index === 0) {

                    ctx.moveTo(
                        point.x,
                        point.y
                    );

                } else {

                    ctx.lineTo(
                        point.x,
                        point.y
                    );
                }
            });

            ctx.strokeStyle = "#198754";
            ctx.lineWidth = 3;

            ctx.stroke();
        }

        // Draw score points and labels
        points.forEach((point, index) => {

            ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                5,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#198754";
            ctx.fill();

            ctx.font = "bold 13px Arial";
            ctx.fillStyle = "#198754";

            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";

            ctx.fillText(
                `${point.score}%`,
                point.x,
                point.y - 10
            );

            ctx.font = "12px Arial";
            ctx.fillStyle = "#6c757d";
            ctx.textBaseline = "top";

            ctx.fillText(
                String(index + 1),
                point.x,
                padding.top + height + 12
            );
        });
    }

    // =========================================
    // EMPTY CHART STATE
    // =========================================

    drawEmptyChart(canvas, message) {

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "#6c757d";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            message,
            canvas.width / 2,
            canvas.height / 2
        );
    }

    // =========================================
    // PROGRESS INDICATORS
    // =========================================

    renderProgress(container, value, color, label) {

        if (!container) return;

        const percentage =
            typeof value === "number" &&
            Number.isFinite(value)

                ? Math.max(
                    0,
                    Math.min(100, value)
                )

                : 0;

        const progress = document.createElement("progress");

        progress.className = "w-100";
        progress.max = 100;
        progress.value = percentage;

        progress.setAttribute(
            "aria-label",
            label
        );

        progress.classList.add(
            color === "bg-success"
                ? "text-success"
                : "text-primary"
        );

        container.appendChild(progress);
    }

    // =========================================
    // UPCOMING DEADLINES
    // =========================================

    renderUpcomingDeadlines(container, applications) {

        const tableBody =
            container.querySelector("#deadlineTableBody");

        if (applications.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;

            cell.className =
                "text-center text-muted";

            cell.textContent =
                "No upcoming deadlines.";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;
        }

        applications.forEach(app => {

            const row = document.createElement("tr");

            [
                app.company,
                app.position,
                app.deadline
            ].forEach(value => {

                const cell =
                    document.createElement("td");

                cell.textContent = value || "N/A";

                row.appendChild(cell);
            });

            const statusCell =
                document.createElement("td");

            const statusBadge =
                document.createElement("span");

            statusBadge.className =
                `badge ${this.getStatusBadgeClass(app.status)}`;

            statusBadge.textContent =
                app.status || "Unknown";

            statusCell.appendChild(statusBadge);

            row.appendChild(statusCell);

            tableBody.appendChild(row);
        });
    }

    // =========================================
    // OVERDUE DEADLINES
    // =========================================

    renderOverdueDeadlines(container, applications) {

        if (applications.length === 0) return;

        const section = container.querySelector(
            "#overdueDeadlineSection"
        );

        const list = container.querySelector(
            "#overdueDeadlineList"
        );

        section.classList.remove("d-none");

        applications.forEach(app => {

            const item = document.createElement("div");

            item.className =
                "alert alert-danger mb-2";

            const company = document.createElement("strong");

            company.textContent =
                app.company || "Unknown Company";

            const details = document.createElement("div");

            details.className = "small";

            details.textContent =
                `${app.position || "Unknown Position"} — ` +
                `Deadline: ${app.deadline}`;

            item.appendChild(company);
            item.appendChild(details);

            list.appendChild(item);
        });
    }

    // =========================================
    // AI MATCH HISTORY DETAILS
    // =========================================

    renderMatchHistoryDetails(container, data) {

        const wrapper = container.querySelector(
            "#matchHistoryDetails"
        );

        if (data.length === 0) return;

        const details = document.createElement("details");

        const summary = document.createElement("summary");

        summary.className = "text-primary";

        summary.textContent =
            "View analysis score details";

        details.appendChild(summary);

        const list = document.createElement("div");

        list.className = "list-group mt-3";

        data.forEach((item, index) => {

            const row = document.createElement("div");

            row.className =
                "list-group-item d-flex " +
                "justify-content-between align-items-center " +
                "flex-wrap gap-2";

            const info = document.createElement("div");

            const title = document.createElement("strong");

            title.textContent =
                `${index + 1}. ${item.company}` +
                (item.position ? ` — ${item.position}` : "");

            const description =
                document.createElement("div");

            description.className =
                "small text-muted";

            description.textContent =
                `${item.resumeName} | ${item.date}`;

            info.appendChild(title);
            info.appendChild(description);

            const score = document.createElement("span");

            score.className = "badge text-bg-success";

            score.textContent =
                this.formatPercentage(item.score);

            row.appendChild(info);
            row.appendChild(score);

            list.appendChild(row);
        });

        details.appendChild(list);
        wrapper.appendChild(details);
    }

    // =========================================
    // RECENT AI ANALYSES
    // =========================================

    renderRecentAnalyses(container, analyses) {

        const list =
            container.querySelector("#recentAnalysesList");

        if (analyses.length === 0) {

            const message = document.createElement("p");

            message.className = "text-muted mb-0";

            message.textContent =
                "No AI analyses saved yet. " +
                "Open the AI Resume Analyzer to get started.";

            list.appendChild(message);

            return;
        }

        analyses.forEach(analysis => {

            const item = document.createElement("div");

            item.className =
                "border rounded p-3 mb-3";

            const layout = document.createElement("div");

            layout.className =
                "d-flex justify-content-between " +
                "align-items-center gap-3 flex-wrap";

            const info = document.createElement("div");

            const title = document.createElement("h6");

            title.className = "mb-1";

            const company = analysis.company || "";
            const position = analysis.position || "";

            title.textContent =
                company || position

                    ? `${company || "Unknown Company"} — ` +
                      `${position || "Unknown Position"}`

                    : "Custom Job Description";

            const resumeName = document.createElement("p");

            resumeName.className =
                "small text-muted mb-1";

            resumeName.textContent =
                `Resume: ${analysis.resumeName || "Unnamed Resume"}`;

            const dateText = document.createElement("p");

            dateText.className =
                "small text-muted mb-0";

            const savedDate =
                analysis.createdAt?.toDate?.();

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

            score.className = "badge text-bg-primary fs-6";

            score.textContent =
                this.formatPercentage(analysis.matchScore);

            const viewButton = document.createElement("button");

            viewButton.type = "button";

            viewButton.className =
                "btn btn-outline-primary btn-sm";

            viewButton.textContent =
                "View in Analyzer";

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
            list.appendChild(item);
        });
    }

    // =========================================
    // ATTACH EVENTS AND DRAW CHARTS
    // =========================================

    attachEvents() {

        if (!currentUser || !this.stats) return;

        const stats = this.stats;

        const applicationsButton =
            document.getElementById(
                "viewApplicationsButton"
            );

        const analyzerButton =
            document.getElementById(
                "openAnalyzerButton"
            );

        if (applicationsButton) {

            applicationsButton.onclick = async () => {

                const { router } = await import(
                    "../controller/app.js"
                );

                await router.navigate("/applications");
            };
        }

        if (analyzerButton) {

            analyzerButton.onclick = async () => {

                const { router } = await import(
                    "../controller/app.js"
                );

                await router.navigate("/analyzer");
            };
        }

        // Draw application status chart
        this.drawStatusChart(

            document.getElementById("statusChart"),

            stats.statusDistribution || []
        );

        // Draw weekly activity chart
        this.drawWeeklyActivityChart(

            document.getElementById(
                "weeklyActivityChart"
            ),

            stats.weeklyActivity || []
        );

        // Draw AI match history chart
        this.drawMatchHistoryChart(

            document.getElementById(
                "matchHistoryChart"
            ),

            stats.matchHistory || []
        );

        // Display weekly activity summary
        const activitySummary =
            document.getElementById(
                "weeklyActivitySummary"
            );

        if (activitySummary) {

            const activity = stats.weeklyActivity || [];

            const totalActivity = activity.reduce(
                (sum, item) => sum + item.count,
                0
            );

            const breakdown = activity
                .map(item => `${item.label}: ${item.count}`)
                .join(" | ");

            activitySummary.textContent =
                `${totalActivity} applications in the last 28 days` +
                (breakdown ? ` — ${breakdown}` : "");
        }
    }

    async onLeave() {

        this.stats = null;

        console.log("HomeView.onLeave() called");
    }
}
