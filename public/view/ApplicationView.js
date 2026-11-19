import { AbstractView } from "./AbstractView.js";

export class ApplicationView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
        this.viewMode = "table";
        this.filters = { search: "", status: "All", sort: "default" };
        this.statuses = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
        this.statusUpdatePending = false;
    }

    async onMount() {
        // Initial setup
    }

    async updateView() {
        const container = document.createElement("div");

        const [applications, resumes] = await Promise.all([
            this.controller.getApplications(),
            this.controller.getResumes()
        ]);

        this.resumes = resumes;
        this.applications = applications;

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

                <!-- Search, filter and sort controls -->
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="row g-3 align-items-end">
                            <div class="col-md-5">
                                <label for="applicationSearch" class="form-label">Search</label>
                                <input id="applicationSearch" type="search" class="form-control"
                                       placeholder="Search by company or position...">
                            </div>
                            <div class="col-md-3">
                                <label for="applicationStatusFilter" class="form-label">Status</label>
                                <select id="applicationStatusFilter" class="form-select">
                                    <option value="All">All Statuses</option>
                                    <option value="Saved">Saved</option>
                                    <option value="Applied">Applied</option>
                                    <option value="Interview">Interview</option>
                                    <option value="Offer">Offer</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>
                            <div class="col-md-4">
                                <label for="applicationSort" class="form-label">Sort by</label>
                                <select id="applicationSort" class="form-select">
                                    <option value="default">Default order</option>
                                    <option value="companyAsc">Company (A–Z)</option>
                                    <option value="companyDesc">Company (Z–A)</option>
                                    <option value="deadline">Deadline (earliest first)</option>
                                    <option value="applicationDate">Application date (newest first)</option>
                                </select>
                            </div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-3 gap-2">
                            <span id="applicationResultCount" class="text-muted small" role="status" aria-live="polite"></span>
                            <button id="clearApplicationFilters" type="button" class="btn btn-outline-secondary btn-sm">Clear Filters</button>
                        </div>
                    </div>
                </div>

                <!-- View Mode -->
                <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <div class="btn-group" role="group" aria-label="Application view">
                        <button id="tableViewButton" type="button" class="btn btn-outline-primary">Table View</button>
                        <button id="boardViewButton" type="button" class="btn btn-outline-primary">Board View</button>
                    </div>
                    <span id="boardHint" class="small text-muted d-none">Drag a card or use its status dropdown.</span>
                </div>
                <div id="applicationUpdateStatus" role="status" aria-live="polite" class="small mb-2"></div>
                <!-- Applications Table -->
                <div id="applicationTableContainer" class="table-responsive">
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

                <!-- Kanban Board -->
                <div id="applicationBoard" class="d-none row row-cols-1 row-cols-md-2 row-cols-xl-5 g-2 mb-4"></div>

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

        container.querySelector("#applicationSearch").value = this.filters.search;
        container.querySelector("#applicationStatusFilter").value = this.filters.status;
        container.querySelector("#applicationSort").value = this.filters.sort;
        this.applyApplicationFilters(container);
        return container;
    }

    // Filter and sort a copy of the loaded records without changing Firestore.
    applyApplicationFilters(container = document) {
        const rawSearch = container.querySelector("#applicationSearch").value;
        const search = rawSearch.trim().toLowerCase();
        const status = container.querySelector("#applicationStatusFilter").value;
        const sort = container.querySelector("#applicationSort").value;
        this.filters = { search: rawSearch, status, sort };

        const filtered = this.applications.filter(app => {
            const searchableText = `${app.company || ""} ${app.position || ""}`.toLowerCase();
            return searchableText.includes(search) &&
                (status === "All" || app.status === status);
        });

        // Missing dates always appear last, regardless of sort direction.
        const compareDates = (a, b, descending = false) => {
            if (!a && !b) return 0;
            if (!a) return 1;
            if (!b) return -1;
            return descending ? b.localeCompare(a) : a.localeCompare(b);
        };

        if (sort === "companyAsc" || sort === "companyDesc") {
            const direction = sort === "companyAsc" ? 1 : -1;
            filtered.sort((a, b) => direction * String(a.company || "").localeCompare(
                String(b.company || ""), undefined, { sensitivity: "base" }
            ));
        } else if (sort === "deadline") {
            filtered.sort((a, b) => compareDates(a.deadline, b.deadline));
        } else if (sort === "applicationDate") {
            filtered.sort((a, b) => compareDates(a.applicationDate, b.applicationDate, true));
        }

        container.querySelector("#applicationTableContainer").classList.toggle("d-none", this.viewMode !== "table");
        container.querySelector("#applicationBoard").classList.toggle("d-none", this.viewMode !== "board");
        container.querySelector("#boardHint").classList.toggle("d-none", this.viewMode !== "board");
        for (const [id, mode] of [["tableViewButton", "table"], ["boardViewButton", "board"]]) {
            const button = container.querySelector("#" + id);
            button.classList.toggle("active", this.viewMode === mode);
            button.setAttribute("aria-pressed", String(this.viewMode === mode));
        }
        container.querySelector("#applicationResultCount").textContent =
            `Showing ${filtered.length} of ${this.applications.length} applications`;
        if (this.viewMode === "board") {
            this.renderApplicationBoard(container, filtered);
        } else {
            this.renderApplicationTable(container, filtered);
        }
    }

    // Rebuild only the table, preserving the form and popup elements.
    renderApplicationTable(container, applications) {
        const tableBody =
            container.querySelector("#applicationTableBody");

        tableBody.replaceChildren();
        container.querySelector("#applicationResultCount").textContent =
            `Showing ${applications.length} of ${this.applications.length} applications`;

        if (applications.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.className = "text-center text-muted py-4";
            cell.textContent = this.applications.length === 0
                ? "No applications added yet."
                : "No applications match your search or filters.";
            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }

        if (applications.length > 0) {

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
                const actionGroup = document.createElement("div");
                actionGroup.className = "d-flex flex-wrap gap-1";
                actionsCell.appendChild(actionGroup);

                this.appendApplicationActions(actionGroup, container, app);

                row.appendChild(actionsCell);
                tableBody.appendChild(row);
            });
        }

    }

    // Shared actions for the table and Kanban cards.
    appendApplicationActions(target, container, app) {
        // Details button
        const detailsButton =
            document.createElement("button");

        detailsButton.textContent = "Details";
        detailsButton.className =
            "btn btn-info btn-sm";

        detailsButton.onclick = () => {
            this.showApplicationDetails(app);
        };

        // Edit button
        const editButton =
            document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className =
            "btn btn-warning btn-sm";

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

            const linkedResume = this.resumes.find(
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

            if (this.statusUpdatePending) return;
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

        target.appendChild(detailsButton);
        target.appendChild(editButton);
        target.appendChild(deleteButton);

    }

    // Render one Kanban column for each supported application status.
    renderApplicationBoard(container, applications) {
        const board = container.querySelector("#applicationBoard");
        board.replaceChildren();
        const colors = ["secondary", "primary", "warning", "success", "danger"];

        this.statuses.forEach((status, index) => {
            const column = document.createElement("div");
            column.className = "col";
            const lane = document.createElement("section");
            lane.className = "card h-100 bg-light border-" + colors[index];
            const heading = document.createElement("h6");
            heading.className = "card-header text-bg-" + colors[index];
            const records = applications.filter(app => app.status === status);
            heading.textContent = `${status} (${records.length})`;
            lane.appendChild(heading);
            const body = document.createElement("div");
            body.className = "card-body p-2 d-flex flex-column gap-2";
            lane.appendChild(body);

            lane.ondragover = event => {
                if (!this.draggedApplicationId || this.statusUpdatePending) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                lane.classList.add("border-3");
            };
            lane.ondragleave = event => {
                if (!lane.contains(event.relatedTarget)) lane.classList.remove("border-3");
            };
            lane.ondrop = event => {
                event.preventDefault();
                lane.classList.remove("border-3");
                const id = this.draggedApplicationId;
                this.draggedApplicationId = null;
                if (id) void this.changeApplicationStatus(id, status);
            };

            if (!records.length) {
                const empty = document.createElement("p");
                empty.className = "small text-muted text-center border rounded p-3 mb-0";
                empty.textContent = "No matching applications";
                body.appendChild(empty);
            }

            records.forEach(app => {
                const card = document.createElement("article");
                card.className = "card shadow-sm p-2";
                card.draggable = !this.statusUpdatePending;
                card.ondragstart = event => {
                    if (this.statusUpdatePending) { event.preventDefault(); return; }
                    this.draggedApplicationId = app.id;
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", app.id);
                    card.classList.add("opacity-50");
                };
                card.ondragend = () => {
                    this.draggedApplicationId = null;
                    card.classList.remove("opacity-50");
                    board.querySelectorAll(".border-3").forEach(el => el.classList.remove("border-3"));
                };
                const company = document.createElement("h6");
                company.className = "text-break mb-1";
                company.textContent = app.company || "Unknown company";
                const role = document.createElement("p");
                role.className = "small text-break mb-2";
                role.textContent = app.position || "Unknown position";
                const deadline = document.createElement("p");
                deadline.className = "small text-muted mb-2";
                deadline.textContent = `Deadline: ${app.deadline || "N/A"}`;
                const select = document.createElement("select");
                select.className = "form-select form-select-sm mb-2";
                select.setAttribute("aria-label", `Change status for ${app.company} ${app.position}`);
                select.disabled = this.statusUpdatePending;
                this.statuses.forEach(value => {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = value;
                    select.appendChild(option);
                });
                select.value = app.status;
                select.onchange = () => void this.changeApplicationStatus(app.id, select.value);
                const actions = document.createElement("div");
                actions.className = "d-flex flex-wrap gap-1";
                this.appendApplicationActions(actions, container, app);
                card.append(company, role, deadline, select, actions);
                body.appendChild(card);
            });
            column.appendChild(lane);
            board.appendChild(column);
        });
    }

    // Persist only the changed status through the existing MVC controller.
    async changeApplicationStatus(id, status) {
        if (this.statusUpdatePending || !this.statuses.includes(status)) return;
        const app = this.applications.find(item => item.id === id);
        if (!app || app.status === status) return;
        const root = document.getElementById("applicationBoard");
        if (!root) return;
        this.statusUpdatePending = true;
        this.applyApplicationFilters();
        const message = document.getElementById("applicationUpdateStatus");
        if (message) message.textContent = "Updating application status...";
        let success = false;
        try {
            success = await this.controller.onUpdateApplication(id, { status });
        } catch (error) {
            console.error("Status update failed:", error);
        } finally {
            this.statusUpdatePending = false;
            if (document.getElementById("applicationBoard")) {
                this.applyApplicationFilters();
                const currentMessage = document.getElementById("applicationUpdateStatus");
                currentMessage.className = success ? "small mb-2 text-success" : "small mb-2 text-danger";
                currentMessage.textContent = success ? `Status updated to ${status}.` : "Could not confirm status update. Refresh to check the saved status.";
            }
        }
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
        document.getElementById("tableViewButton").onclick = () => {
            this.viewMode = "table";
            this.applyApplicationFilters();
        };
        document.getElementById("boardViewButton").onclick = () => {
            this.viewMode = "board";
            this.applyApplicationFilters();
        };
        const search = document.getElementById("applicationSearch");
        const status = document.getElementById("applicationStatusFilter");
        const sort = document.getElementById("applicationSort");
        const clear = document.getElementById("clearApplicationFilters");

        search.oninput = () => this.applyApplicationFilters();
        status.onchange = () => this.applyApplicationFilters();
        sort.onchange = () => this.applyApplicationFilters();
        clear.onclick = () => {
            search.value = "";
            status.value = "All";
            sort.value = "default";
            this.applyApplicationFilters();
        };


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

                    const updated = await this.controller.onUpdateApplication(
                        editId,
                        application
                    );
                    if (!updated) throw new Error("Update was not confirmed.");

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