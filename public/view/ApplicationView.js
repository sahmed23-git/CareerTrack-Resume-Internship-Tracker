
import { AbstractView } from "./AbstractView.js";

export class ApplicationView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        // Initial setup for Applications page
    }

    async updateView() {
        const container = document.createElement("div");

        // Get applications from the Controller
        const applications = await this.controller.getApplications();

        container.innerHTML = `
            <div class="container mt-4">

                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2>My Applications</h2>

                    <button id="addApplicationButton" class="btn btn-primary">
                        + Add Application
                    </button>
                </div>

                <!-- Applications Table -->
                <div class="table-responsive">
                    <table class="table table-striped table-hover">
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Position</th>
                                <th>Status</th>
                                <th>Deadline</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="applicationTableBody">
                            <tr>
                                <td colspan="5" class="text-center">
                                    No applications added yet.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Add/Edit Application Form -->
                <div id="applicationFormContainer" class="card p-4 mt-4 d-none">

                    <h3 id="applicationFormTitle">Add New Application</h3>

                    <form id="applicationForm">

                        <div class="mb-3">
                            <label class="form-label">Company</label>
                            <input type="text" name="company"
                                class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Position</label>
                            <input type="text" name="position"
                                class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Status</label>
                            <select name="status" class="form-select">
                                <option value="Saved">Saved</option>
                                <option value="Applied">Applied</option>
                                <option value="Interview">Interview</option>
                                <option value="Offer">Offer</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Deadline</label>
                            <input type="date" name="deadline"
                                class="form-control">
                        </div>

                        <button type="submit" class="btn btn-success"
                            id="saveApplicationButton">
                            Save Application
                        </button>

                        <button type="button" id="cancelApplicationButton"
                            class="btn btn-secondary">
                            Cancel
                        </button>

                    </form>
                </div>

            </div>
        `;

        // Display applications retrieved from Firestore
        const tableBody = container.querySelector("#applicationTableBody");

        if (applications.length > 0) {

            tableBody.replaceChildren();

            applications.forEach(app => {

                const row = document.createElement("tr");

                // Display application information
                [
                    app.company,
                    app.position,
                    app.status,
                    app.deadline || "N/A"
                ].forEach(value => {

                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);

                });

                // Actions column
                const actionsCell = document.createElement("td");

                // Create Edit button
                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "btn btn-warning btn-sm me-2";

                editButton.onclick = () => {

                    const formContainer = document.getElementById("applicationFormContainer");
                    const form = document.getElementById("applicationForm");

                    // Fill form with existing application data
                    form.elements["company"].value = app.company;
                    form.elements["position"].value = app.position;
                    form.elements["status"].value = app.status;
                    form.elements["deadline"].value = app.deadline || "";

                    // Store Firestore document ID
                    form.dataset.editId = app.id;

                    // Change form title and button
                    document.getElementById("applicationFormTitle").textContent =
                        "Edit Application";

                    document.getElementById("saveApplicationButton").textContent =
                        "Update Application";

                    // Show form
                    formContainer.classList.remove("d-none");
                };

                // Create Delete button
                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "btn btn-danger btn-sm";

                deleteButton.onclick = async () => {

                    const confirmed = confirm(
                        `Are you sure you want to delete the application for ${app.company}?`
                    );

                    if (!confirmed) {
                        return;
                    }

                    deleteButton.disabled = true;

                    await this.controller.onDeleteApplication(app.id);
                };

                // Add buttons to Actions column
                actionsCell.appendChild(editButton);
                actionsCell.appendChild(deleteButton);

                row.appendChild(actionsCell);
                tableBody.appendChild(row);

            });
        }

        return container;
    }

    attachEvents() {

        const addButton = document.getElementById("addApplicationButton");
        const cancelButton = document.getElementById("cancelApplicationButton");
        const formContainer = document.getElementById("applicationFormContainer");
        const applicationForm = document.getElementById("applicationForm");
        const formTitle = document.getElementById("applicationFormTitle");
        const saveButton = document.getElementById("saveApplicationButton");

        // Show form for adding a new application
        addButton.onclick = () => {

            applicationForm.reset();
            delete applicationForm.dataset.editId;

            formTitle.textContent = "Add New Application";
            saveButton.textContent = "Save Application";

            formContainer.classList.remove("d-none");
        };

        // Hide form and clear editing state
        cancelButton.onclick = () => {

            applicationForm.reset();
            delete applicationForm.dataset.editId;

            formTitle.textContent = "Add New Application";
            saveButton.textContent = "Save Application";

            formContainer.classList.add("d-none");
        };

        // Save new application or update existing application
        applicationForm.onsubmit = async (e) => {
            e.preventDefault();

            const application = {
                company: applicationForm.elements["company"].value.trim(),
                position: applicationForm.elements["position"].value.trim(),
                status: applicationForm.elements["status"].value,
                deadline: applicationForm.elements["deadline"].value
            };

            const editId = applicationForm.dataset.editId;

            saveButton.disabled = true;

            try {

                if (editId) {
                    // Update existing application in Firestore
                    await this.controller.onUpdateApplication(editId, application);
                } else {
                    // Save new application to Firestore
                    await this.controller.onSubmitApplicationForm(application);
                }

            } finally {
                saveButton.disabled = false;
            }
        };
    }

    async onLeave() {
        // Cleanup when leaving this page
    }
}
