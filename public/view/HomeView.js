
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

        // Retrieve real dashboard statistics from Firestore
        const stats = await this.controller.getDashboardStats();

        viewWrapper.innerHTML = `
            <div class="container mt-4">

                <div class="mb-4">
                    <h2>CareerTrack Dashboard</h2>
                    <p class="text-muted">
                        Track your internship and job applications.
                    </p>
                </div>

                <!-- Dashboard Statistics -->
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

                <!-- Upcoming Deadlines -->
                <div class="card mb-4">
                    <div class="card-header">
                        <h4 class="mb-0">Upcoming Deadlines</h4>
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

                                <tbody id="deadlineTableBody"></tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Navigation -->
                <div class="mb-4">
                    <button id="viewApplicationsButton"
                        class="btn btn-primary">
                        View My Applications
                    </button>
                </div>

            </div>
        `;

        // Display upcoming deadlines
        const tableBody = viewWrapper.querySelector("#deadlineTableBody");

        if (stats.upcomingDeadlines.length === 0) {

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
                    cell.textContent = value;
                    row.appendChild(cell);

                });

                tableBody.appendChild(row);
            });
        }

        return viewWrapper;
    }

    attachEvents() {

        const viewApplicationsButton =
            document.getElementById("viewApplicationsButton");

        viewApplicationsButton.onclick = async () => {

            // Use the existing SPA router
            const { router } = await import("../controller/app.js");

            await router.navigate("/applications");
        };
    }

    async onLeave() {
        console.log("HomeView.onLeave() called");
    }
}
