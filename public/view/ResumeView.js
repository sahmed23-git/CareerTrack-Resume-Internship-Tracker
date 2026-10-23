
import { AbstractView } from "./AbstractView.js";

export class ResumeView extends AbstractView {

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        // Router.js handles rendering
    }

    async updateView() {
        const container = document.createElement("div");

        // Retrieve resumes from the Controller
        const resumes = await this.controller.getResumes();

        container.innerHTML = `
            <div class="container mt-4">

                <h2 class="mb-4">Resume Manager</h2>

                <!-- Upload Resume Form -->
                <div class="card p-4 mb-4">
                    <h4>Upload Resume</h4>

                    <p class="text-muted">
                        Upload a PDF resume (maximum 10 MB).
                    </p>

                    <form id="resumeUploadForm">
                        <div class="mb-3">
                            <label for="resumeFile" class="form-label">
                                Select Resume
                            </label>

                            <input
                                type="file"
                                name="resume"
                                id="resumeFile"
                                class="form-control"
                                accept=".pdf,application/pdf"
                                required
                            >
                        </div>

                        <button
                            type="submit"
                            id="uploadResumeButton"
                            class="btn btn-primary">
                            Upload Resume
                        </button>
                    </form>
                </div>

                <!-- Uploaded Resumes -->
                <h4 class="mb-3">My Resumes</h4>

                <div id="resumeList" class="list-group"></div>

            </div>
        `;

        const resumeList = container.querySelector("#resumeList");

        // Display message if no resumes exist
        if (resumes.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "text-muted";
            emptyMessage.textContent = "No resumes uploaded yet.";

            resumeList.appendChild(emptyMessage);
        }

        // Display uploaded resumes
        resumes.forEach(resume => {

            const item = document.createElement("div");

            item.className =
                "list-group-item d-flex justify-content-between align-items-center gap-3";

            // Resume information
            const details = document.createElement("div");

            const name = document.createElement("h6");
            name.className = "mb-1";
            name.textContent = resume.name;

            const date = document.createElement("small");
            date.className = "text-muted";
            date.textContent = `Uploaded: ${
                new Date(resume.uploadDate).toLocaleDateString()
            }`;

            details.appendChild(name);
            details.appendChild(date);

            // View PDF button
            const viewButton = document.createElement("a");

            viewButton.textContent = "View PDF";
            viewButton.className = "btn btn-outline-primary btn-sm me-2";
            viewButton.href = resume.fileURL;
            viewButton.target = "_blank";
            viewButton.rel = "noopener noreferrer";

            // Delete Resume button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "btn btn-danger btn-sm";

            // Handle Delete button click
            deleteButton.onclick = async () => {

                const confirmed = confirm(
                    `Are you sure you want to delete ${resume.name}?`
                );

                if (!confirmed) {
                    return;
                }

                // Prevent multiple clicks
                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                // Ask Controller to delete resume
                try {
                    const success = await this.controller.onDeleteResume(resume.id);

                    if (!success && deleteButton.isConnected) {
                        deleteButton.disabled = false;
                        deleteButton.textContent = "Delete";
                    }
                } catch (error) {
                    console.error("Error deleting resume:", error);

                    if (deleteButton.isConnected) {
                        deleteButton.disabled = false;
                        deleteButton.textContent = "Delete";
                    }
                }
            };

            // Group action buttons
            const actions = document.createElement("div");
            actions.className = "d-flex align-items-center flex-shrink-0";

            actions.appendChild(viewButton);
            actions.appendChild(deleteButton);

            // Add information and actions to list
            item.appendChild(details);
            item.appendChild(actions);

            resumeList.appendChild(item);
        });

        return container;
    }

    attachEvents() {

        const uploadForm = document.getElementById("resumeUploadForm");
        const uploadButton = document.getElementById("uploadResumeButton");

        // Handle PDF upload
        uploadForm.onsubmit = async (e) => {
            e.preventDefault();

            const file = uploadForm.elements["resume"].files[0];

            if (!file) {
                alert("Please select a PDF file.");
                return;
            }

            // Validate file type
            if (file.type !== "application/pdf") {
                alert("Only PDF files are allowed.");
                return;
            }

            // Validate file size
            if (file.size >= 10 * 1024 * 1024) {
                alert("File must be smaller than 10 MB.");
                return;
            }

            uploadButton.disabled = true;
            uploadButton.textContent = "Uploading...";

            try {
                await this.controller.onUploadResume(file);

            } catch (error) {
                console.error("Upload error:", error);

            } finally {
                // Controller may replace the form after rendering
                if (uploadButton.isConnected) {
                    uploadButton.disabled = false;
                    uploadButton.textContent = "Upload Resume";
                }
            }
        };
    }

    async onLeave() {
        // Cleanup when leaving the Resume Manager
    }
}
