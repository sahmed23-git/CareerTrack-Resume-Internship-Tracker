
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

                <!-- Add / Edit Application Modal -->
                <div class="modal fade"
                     id="applicationFormModal"
                     tabindex="-1"
                     aria-labelledby="applicationFormTitle"
                     aria-hidden="true">

                    <div class="modal-dialog modal-lg
                                modal-dialog-centered
                                modal-dialog-scrollable">

                        <div class="modal-content">

                            <div class="modal-header">
                                <h5 class="modal-title"
                                    id="applicationFormTitle">
                                    Add New Application
                                </h5>

                                <button type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Close">
                                </button>
                            </div>

                            <div class="modal-body p-4">

                                <form id="applicationForm">

                                    <div class="mb-3">
                                        <label class="form-label">
                                            Company
                                        </label>
                                        <input type="text"
                                               name="company"
                                               class="form-control"
                                               required>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">
                                            Position
                                        </label>
                                        <input type="text"
                                               name="position"
                                               class="form-control"
                                               required>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">
                                            Status
                                        </label>
                                        <select name="status"
                                                class="form-select">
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
                                        <input type="date"
                                               name="deadline"
                                               class="form-control">
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">
                                            Job Posting URL
                                        </label>
                                        <input type="url"
                                               name="jobUrl"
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
                                        <input type="date"
                                               name="applicationDate"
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

                                </form>

                            </div>

                            <div class="modal-footer">
                                <button type="button"
                                        id="cancelApplicationButton"
                                        class="btn btn-outline-secondary"
                                        data-bs-dismiss="modal">
                                    Cancel
                                </button>

                                <button type="submit"
                                        form="applicationForm"
                                        id="saveApplicationButton"
                                        class="btn btn-primary">
                                    Save Application
                                </button>
                            </div>

                        </div>
                    </div>
                </div>

                <!-- Application Details Modal -->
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

        // Populate resume dropdown
        const resumeSelect =
            container.querySelector("#resumeSelect");

        resumes.forEach(resume => {
            const option = document.createElement("option");
            option.value = resume.id;
            option.textContent = resume.name || "Unnamed PDF";
            resumeSelect.appendChild(option);
        });

        // Display applications in table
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

                // Details button
                const detailsButton =
                    document.createElement("button");

                detailsButton.textContent = "Details";
                detailsButton.className =
                    "btn btn-info btn-sm me-2";

                detailsButton.onclick = () => {
                    this.showApplicationDetails(app);
                };

                // Edit button
                const editButton =
                    document.createElement("button");

                editButton.textContent = "Edit";
                editButton.className =
                    "btn btn-warning btn-sm me-2";

                editButton.onclick = () => {

                    const form =
                        container.querySelector("#applicationForm");

                    form.reset();

                    for (const field of [
                        "company",
                        "position",
                        "status",
                        "deadline",
                        "jobUrl",
                        "jobDescription",
                        "applicationDate",
                        "notes"
                    ]) {
                        form.elements[field].value =
                            app[field] ||
                            (field === "status" ? "Saved" : "");
                    }

                    const linkedResume = resumes.find(
                        resume => resume.id === app.resumeId
                    );

                    form.elements["resumeId"].value =
                        linkedResume ? linkedResume.id : "";

                    form.dataset.editId = app.id;

                    container.querySelector(
                        "#applicationFormTitle"
                    ).textContent = "Edit Application";

                    container.querySelector(
                        "#saveApplicationButton"
                    ).textContent = "Update Application";

                    // Open popup instead of scrolling down
                    this.showFormModal(container);
                };

                // Delete button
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

    // Display all application information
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

        // Job Posting URL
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

        // Display linked resume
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

            if (linkedResume.fileURL) {

                try {

                    const url = new URL(linkedResume.fileURL);

                    if (url.protocol === "https:") {

                        const link = document.createElement("a");

                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = "View Linked Resume";
                        link.className =
                            "btn btn-outline-primary btn-sm mt-2";

                        section.appendChild(link);
                    }

                } catch {
                    // Invalid link: display filename only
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

    // Open Add / Edit popup
    showFormModal(container = document) {

        const modalElement =
            container.querySelector("#applicationFormModal");

        if (
            typeof bootstrap === "undefined" ||
            !bootstrap.Modal
        ) {
            alert("Bootstrap Modal JavaScript is not loaded.");
            return;
        }

        bootstrap.Modal.getOrCreateInstance(
            modalElement
        ).show();
    }

    attachEvents() {

        const addButton =
            document.getElementById("addApplicationButton");

        const applicationForm =
            document.getElementById("applicationForm");

        const formTitle =
            document.getElementById("applicationFormTitle");

        const saveButton =
            document.getElementById("saveApplicationButton");

        const modalElement =
            document.getElementById("applicationFormModal");

        // Add Application button
        addButton.onclick = () => {

            applicationForm.reset();
            delete applicationForm.dataset.editId;

            formTitle.textContent = "Add New Application";
            saveButton.textContent = "Save Application";

            this.showFormModal();
        };

        // Reset after closing popup
        modalElement.addEventListener(
            "hidden.bs.modal",
            () => {
                if (!saveButton.disabled) {
                    applicationForm.reset();
                    delete applicationForm.dataset.editId;
                }
            }
        );

        // Add or update application
        applicationForm.onsubmit = async (event) => {

            event.preventDefault();

            if (
                saveButton.disabled ||
                !applicationForm.reportValidity()
            ) {
                return;
            }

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

                resumeId:
                    applicationForm.elements["resumeId"].value
            };

            const editId = applicationForm.dataset.editId;

            saveButton.disabled = true;

            saveButton.textContent =
                editId ? "Updating..." : "Saving...";

            try {

                // Close popup before controller refreshes the page
                const modal =
                    bootstrap.Modal.getOrCreateInstance(
                        modalElement
                    );

                if (modalElement.classList.contains("show")) {

                    const hidden = new Promise(resolve => {

                        modalElement.addEventListener(
                            "hidden.bs.modal",
                            resolve,
                            { once: true }
                        );
                    });

                    modal.hide();
                    await hidden;
                }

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

                alert(
                    "Could not save the application. Please try again."
                );

                if (modalElement.isConnected) {

                    bootstrap.Modal.getOrCreateInstance(
                        modalElement
                    ).show();
                }

            } finally {

                if (saveButton.isConnected) {

                    saveButton.disabled = false;

                    saveButton.textContent = editId
                        ? "Update Application"
                        : "Save Application";
                }
            }
        };
    }

    async onLeave() {
        // Cleanup when leaving this page
    }
}
