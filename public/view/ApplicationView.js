
import { AbstractView } from "./AbstractView.js";
import { ResumeModel } from "../model/ResumeModel.js";

export class ApplicationView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
        this.resumeModel = new ResumeModel();
    }

    async onMount() {
        // Initial setup
    }

    async updateView() {
        const container = document.createElement("div");

        // Load applications and resumes from Firestore
        const [applications, resumes] = await Promise.all([
            this.controller.getApplications(),
            this.resumeModel.getResumes()
        ]);

        this.resumes = resumes;

        container.innerHTML = `
            <div class="container mt-4">

                <div class="d-flex justify-content-between
                            align-items-center mb-4">
                    <h2>My Applications</h2>

                    <button id="addApplicationButton"
                            class="btn btn-primary">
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

                <!-- Add / Edit Form -->
                <div id="applicationFormContainer"
                     class="card p-4 mt-4 d-none">

                    <h3 id="applicationFormTitle">
                        Add New Application
                    </h3>

                    <form id="applicationForm">

                        <div class="mb-3">
                            <label class="form-label">
                                Company
                            </label>
                            <input type="text" name="company"
                                   class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Position
                            </label>
                            <input type="text" name="position"
                                   class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Status
                            </label>
                            <select name="status" class="form-select">
                                <option value="Saved">Saved</option>
                                <option value="Applied">Applied</option>
                                <option value="Interview">Interview</option>
                                <option value="Offer">Offer</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Deadline
                            </label>
                            <input type="date" name="deadline"
                                   class="form-control">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Job Posting URL
                            </label>
                            <input type="url" name="jobUrl"
                                   class="form-control"
                                   placeholder="https://company.com/careers">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Job Description
                            </label>
                            <textarea name="jobDescription"
                                      class="form-control"
                                      rows="5"
                                      placeholder="Paste the job description here..."></textarea>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Application Date
                            </label>
                            <input type="date" name="applicationDate"
                                   class="form-control">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">
                                Notes
                            </label>
                            <textarea name="notes"
                                      class="form-control"
                                      rows="3"
                                      placeholder="Interview notes, reminders..."></textarea>
                        </div>

                        <!-- NEW: Linked Resume -->
                        <div class="mb-3">
                            <label class="form-label">
                                Resume Used
                            </label>

                            <select name="resumeId"
                                    id="resumeSelect"
                                    class="form-select">
                                <option value="">
                                    No resume selected
                                </option>
                            </select>

                            <div class="form-text">
                                Choose a PDF uploaded through
                                Resume Manager.
                            </div>
                        </div>

                        <button type="submit"
                                id="saveApplicationButton"
                                class="btn btn-success">
                            Save Application
                        </button>

                        <button type="button"
                                id="cancelApplicationButton"
                                class="btn btn-secondary">
                            Cancel
                        </button>

                    </form>
                </div>

                <!-- Details Modal -->
                <div class="modal fade"
                     id="applicationDetailsModal"
                     tabindex="-1"
                     aria-labelledby="applicationDetailsTitle"
                     aria-hidden="true">

                    <div class="modal-dialog modal-lg
                                modal-dialog-scrollable">
                        <div class="modal-content">

                            <div class="modal-header">
                                <h5 class="modal-title"
                                    id="applicationDetailsTitle">
                                    Application Details
                                </h5>

                                <button type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Close">
                                </button>
                            </div>

                            <div class="modal-body"
                                 id="applicationDetailsBody">
                            </div>

                            <div class="modal-footer">
                                <button type="button"
                                        class="btn btn-secondary"
                                        data-bs-dismiss="modal">
                                    Close
                                </button>
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        `;

        // Populate the resume dropdown safely
        const resumeSelect =
            container.querySelector("#resumeSelect");

        resumes.forEach(resume => {
            const option = document.createElement("option");
            option.value = resume.id;
            option.textContent = resume.name || "Unnamed PDF";

            resumeSelect.appendChild(option);
        });

        // Display existing applications
        const tableBody =
            container.querySelector("#applicationTableBody");

        if (applications.length > 0) {
            tableBody.replaceChildren();

            applications.forEach(app => {
                const row = document.createElement("tr");

                [
                    app.company,
                    app.position,
                    app.status,
                    app.deadline || "N/A"
                ].forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value ?? "";
                    row.appendChild(cell);
                });

                const actionsCell =
                    document.createElement("td");

                actionsCell.className = "text-nowrap";

                // Details Button
                const detailsButton =
                    document.createElement("button");

                detailsButton.textContent = "Details";
                detailsButton.className =
                    "btn btn-info btn-sm me-2";

                detailsButton.onclick = () => {
                    this.showApplicationDetails(app);
                };

                // Edit Button
                const editButton =
                    document.createElement("button");

                editButton.textContent = "Edit";
                editButton.className =
                    "btn btn-warning btn-sm me-2";

                editButton.onclick = () => {
                    const formContainer =
                        container.querySelector(
                            "#applicationFormContainer"
                        );

                    const form =
                        container.querySelector(
                            "#applicationForm"
                        );

                    form.elements["company"].value =
                        app.company || "";

                    form.elements["position"].value =
                        app.position || "";

                    form.elements["status"].value =
                        app.status || "Saved";

                    form.elements["deadline"].value =
                        app.deadline || "";

                    form.elements["jobUrl"].value =
                        app.jobUrl || "";

                    form.elements["jobDescription"].value =
                        app.jobDescription || "";

                    form.elements["applicationDate"].value =
                        app.applicationDate || "";

                    form.elements["notes"].value =
                        app.notes || "";

                    // NEW: Load the previously selected resume
                    const linkedResume = resumes.find(
                        resume => resume.id === app.resumeId
                    );

                    form.elements["resumeId"].value =
                        linkedResume ? linkedResume.id : "";

                    // Store application document ID
                    form.dataset.editId = app.id;

                    container.querySelector(
                        "#applicationFormTitle"
                    ).textContent = "Edit Application";

                    container.querySelector(
                        "#saveApplicationButton"
                    ).textContent = "Update Application";

                    formContainer.classList.remove("d-none");

                    formContainer.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                };

                // Delete Button
                const deleteButton =
                    document.createElement("button");

                deleteButton.textContent = "Delete";
                deleteButton.className =
                    "btn btn-danger btn-sm";

                deleteButton.onclick = async () => {
                    const confirmed = confirm(
                        `Are you sure you want to delete the application for ${app.company}?`
                    );

                    if (!confirmed) return;

                    deleteButton.disabled = true;

                    try {
                        await this.controller.onDeleteApplication(
                            app.id
                        );
                    } catch (error) {
                        console.error(
                            "Failed to delete application:",
                            error
                        );

                        alert("Could not delete the application.");
                        deleteButton.disabled = false;
                    }
                };

                actionsCell.appendChild(detailsButton);
                actionsCell.appendChild(editButton);
                actionsCell.appendChild(deleteButton);

                row.appendChild(actionsCell);
                tableBody.appendChild(row);
            });
        }

        return container;
    }

    // Show all application information
    showApplicationDetails(app) {
        const title = document.getElementById(
            "applicationDetailsTitle"
        );

        const body = document.getElementById(
            "applicationDetailsBody"
        );

        const modalElement = document.getElementById(
            "applicationDetailsModal"
        );

        title.textContent =
            `${app.company || "Application"} — Details`;

        body.replaceChildren();

        // Reusable safe text display
        const addDetail = (label, value) => {
            const section = document.createElement("div");
            section.className = "mb-3";

            const heading = document.createElement("strong");
            heading.textContent = label;

            const content = document.createElement("div");
            content.className = "mt-1";

            content.style.whiteSpace = "pre-wrap";
            content.style.overflowWrap = "anywhere";
            content.textContent = value || "N/A";

            section.appendChild(heading);
            section.appendChild(content);
            body.appendChild(section);
        };

        addDetail("Company", app.company);
        addDetail("Position", app.position);
        addDetail("Status", app.status);
        addDetail("Deadline", app.deadline);
        addDetail("Application Date", app.applicationDate);

        // Job URL
        const urlSection = document.createElement("div");
        urlSection.className = "mb-3";

        const urlHeading = document.createElement("strong");
        urlHeading.textContent = "Job Posting URL";

        const urlContent = document.createElement("div");
        urlContent.className = "mt-1";

        if (app.jobUrl) {
            try {
                const url = new URL(app.jobUrl);

                if (
                    url.protocol === "https:" ||
                    url.protocol === "http:"
                ) {
                    const link = document.createElement("a");

                    link.href = url.href;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = app.jobUrl;
                    link.style.overflowWrap = "anywhere";

                    urlContent.appendChild(link);
                } else {
                    urlContent.textContent = "Invalid URL";
                }
            } catch {
                urlContent.textContent = "Invalid URL";
            }
        } else {
            urlContent.textContent = "N/A";
        }

        urlSection.appendChild(urlHeading);
        urlSection.appendChild(urlContent);
        body.appendChild(urlSection);

        addDetail("Job Description", app.jobDescription);
        addDetail("Notes", app.notes);

        // NEW: Display linked resume
        const linkedResume = (this.resumes || []).find(
            resume => resume.id === app.resumeId
        );

        if (linkedResume) {
            const section = document.createElement("div");
            section.className = "mb-3";

            const heading = document.createElement("strong");
            heading.textContent = "Resume Used";

            const content = document.createElement("div");
            content.className = "mt-1";

            content.textContent =
                linkedResume.name || "Unnamed PDF";

            section.appendChild(heading);
            section.appendChild(content);

            // Add View PDF link if available
            if (linkedResume.fileURL) {
                try {
                    const url = new URL(linkedResume.fileURL);

                    if (url.protocol === "https:") {
                        const link = document.createElement("a");

                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = "View Linked Resume";
                        link.className = "btn btn-outline-primary btn-sm mt-2";

                        section.appendChild(link);
                    }
                } catch {
                    // Invalid link: show filename only
                }
            }

            body.appendChild(section);
        } else if (app.resumeId) {
            addDetail(
                "Resume Used",
                "Previously linked resume is no longer available."
            );
        } else {
            addDetail("Resume Used", "No resume selected");
        }

        if (
            typeof bootstrap === "undefined" ||
            !bootstrap.Modal
        ) {
            alert("Bootstrap Modal JavaScript is not loaded.");
            return;
        }

        const modal = bootstrap.Modal.getOrCreateInstance(
            modalElement
        );

        modal.show();
    }

    attachEvents() {
        const addButton = document.getElementById(
            "addApplicationButton"
        );

        const cancelButton = document.getElementById(
            "cancelApplicationButton"
        );

        const formContainer = document.getElementById(
            "applicationFormContainer"
        );

        const applicationForm = document.getElementById(
            "applicationForm"
        );

        const formTitle = document.getElementById(
            "applicationFormTitle"
        );

        const saveButton = document.getElementById(
            "saveApplicationButton"
        );

        // Add Application
        addButton.onclick = () => {
            applicationForm.reset();
            delete applicationForm.dataset.editId;

            formTitle.textContent = "Add New Application";
            saveButton.textContent = "Save Application";

            formContainer.classList.remove("d-none");
        };

        // Cancel
        cancelButton.onclick = () => {
            applicationForm.reset();
            delete applicationForm.dataset.editId;

            formTitle.textContent = "Add New Application";
            saveButton.textContent = "Save Application";

            formContainer.classList.add("d-none");
        };

        // Add or update an application
        applicationForm.onsubmit = async (e) => {
            e.preventDefault();

            const application = {
                company:
                    applicationForm.elements["company"].value.trim(),

                position:
                    applicationForm.elements["position"].value.trim(),

                status:
                    applicationForm.elements["status"].value,

                deadline:
                    applicationForm.elements["deadline"].value,

                jobUrl:
                    applicationForm.elements["jobUrl"].value.trim(),

                jobDescription:
                    applicationForm.elements["jobDescription"].value.trim(),

                applicationDate:
                    applicationForm.elements["applicationDate"].value,

                notes:
                    applicationForm.elements["notes"].value.trim(),

                // NEW: Reference to uploaded resume
                resumeId:
                    applicationForm.elements["resumeId"].value
            };

            const editId = applicationForm.dataset.editId;

            saveButton.disabled = true;

            try {
                if (editId) {
                    await this.controller.onUpdateApplication(
                        editId,
                        application
                    );
                } else {
                    await this.controller.onSubmitApplicationForm(
                        application
                    );
                }
            } catch (error) {
                console.error(
                    "Failed to save application:",
                    error
                );

                alert("Could not save the application.");
            } finally {
                saveButton.disabled = false;
            }
        };
    }

    async onLeave() {
        // Cleanup when leaving this page
    }
}
