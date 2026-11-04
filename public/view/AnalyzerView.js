
import { AbstractView } from "./AbstractView.js";

export class AnalyzerView extends AbstractView {

    constructor(controller) {
        super();

        this.controller = controller;
        this.resumes = [];
        this.applications = [];
        this.analyses = [];

        this.extractedResumeText = "";
        this.extractedResumeId = "";

        this.isExtracting = false;
        this.isAnalyzing = false;
        this.isActive = false;
        this.requestVersion = 0;
    }

    async onMount() {
        this.isActive = true;
    }

    async updateView() {
        const container = document.createElement("div");

        const [resumes, applications, analyses] = await Promise.all([
            this.controller.getResumes(),
            this.controller.getApplications(),
            this.controller.getAnalyses()
        ]);

        this.resumes = resumes;
        this.applications = applications;
        this.analyses = analyses;

        this.extractedResumeText = "";
        this.extractedResumeId = "";

        container.innerHTML = `
            <div class="container mt-4 mb-5">

                <div class="mb-4">
                    <h2>AI Resume Analyzer</h2>
                    <p class="text-muted">
                        Compare your resume with job requirements
                        using Google Gemini AI.
                    </p>
                </div>

                <!-- Analyzer Form -->
                <div class="card shadow-sm mb-4">
                    <div class="card-body p-4">

                        <h5 class="mb-4">Analyze Your Resume</h5>

                        <div class="mb-3">
                            <label for="analyzerResume"
                                   class="form-label">
                                Select Resume
                            </label>

                            <select id="analyzerResume"
                                    class="form-select">
                                <option value="">
                                    -- Select an uploaded resume --
                                </option>
                            </select>
                        </div>

                        <div class="mb-3">
                            <button id="previewResumeButton"
                                    type="button"
                                    class="btn btn-outline-primary">
                                Preview Resume Text
                            </button>
                        </div>

                        <div id="previewStatus"
                             class="small mb-3"
                             role="status"
                             aria-live="polite"></div>

                        <div id="resumePreviewContainer"
                             class="card bg-light mb-4 d-none">
                            <div class="card-body">

                                <h6>Extracted Resume Text</h6>

                                <pre id="resumePreviewText"
                                     class="mb-0"
                                     style="
                                         white-space: pre-wrap;
                                         overflow-wrap: anywhere;
                                         max-height: 300px;
                                         overflow-y: auto;
                                     "></pre>
                            </div>
                        </div>

                        <div class="mb-3">
                            <label for="analyzerApplication"
                                   class="form-label">
                                Select Saved Application
                            </label>

                            <select id="analyzerApplication"
                                    class="form-select">
                                <option value="">
                                    -- Enter a custom job description --
                                </option>
                            </select>
                        </div>

                        <div class="mb-3">
                            <label for="analyzerJobDescription"
                                   class="form-label">
                                Job Description
                            </label>

                            <textarea id="analyzerJobDescription"
                                      class="form-control"
                                      rows="7"
                                      placeholder="Paste a job description here..."></textarea>
                        </div>

                        <button id="analyzeResumeButton"
                                type="button"
                                class="btn btn-primary"
                                disabled>
                            Analyze Resume
                        </button>

                        <div id="analysisStatus"
                             class="small mt-3"
                             role="status"
                             aria-live="polite"></div>

                    </div>
                </div>

                <!-- Analysis History -->
                <div class="card shadow-sm">

                    <div class="card-body p-4">

                        <div class="d-flex justify-content-between
                                    align-items-center mb-3">

                            <h4 class="mb-0">Analysis History</h4>

                            <button id="refreshHistoryButton"
                                    type="button"
                                    class="btn btn-outline-secondary btn-sm">
                                Refresh
                            </button>
                        </div>

                        <p class="text-muted small">
                            View or delete your previous
                            AI resume analyses.
                        </p>

                        <div id="historyStatus"
                             class="small mb-3"
                             role="status"
                             aria-live="polite"></div>

                        <div id="analysisHistoryList"></div>

                    </div>
                </div>

            </div>

            <!-- AI RESULTS POPUP -->
            <dialog id="analysisResultsModal"
                    aria-labelledby="resultsModalTitle"
                    style="
                        width: min(900px, 94vw);
                        max-width: 94vw;
                        max-height: 90vh;
                        padding: 0;
                        border: none;
                        border-radius: 16px;
                        box-shadow: 0 20px 65px rgba(0,0,0,0.25);
                        overflow: hidden;
                    ">

                <div class="d-flex flex-column"
                     style="max-height: 90vh;">

                    <!-- Popup Header -->
                    <div class="d-flex justify-content-between
                                align-items-start gap-3
                                border-bottom p-4">

                        <div>
                            <h4 id="resultsModalTitle" class="mb-1">
                                AI Resume Analysis
                            </h4>

                            <p id="resultsModalSubtitle"
                               class="text-muted small mb-0"></p>
                        </div>

                        <button id="closeResultsIcon"
                                type="button"
                                class="btn-close"
                                aria-label="Close results">
                        </button>
                    </div>

                    <!-- Scrollable Popup Content -->
                    <div class="p-4 overflow-auto">

                        <div class="alert alert-secondary small mb-4">
                            This analysis is generated by AI.
                            The match percentage is an estimate,
                            not an official employer ATS score.
                        </div>

                        <!-- Match Score -->
                        <div class="text-center mb-4">

                            <h6 class="text-muted">
                                Estimated Resume Match
                            </h6>

                            <h1 id="matchScoreText"
                                class="display-4 fw-bold mb-3"></h1>

                            <div class="progress"
                                 style="height: 14px;">

                                <div id="matchScoreBar"
                                     class="progress-bar bg-success"
                                     role="progressbar"
                                     style="width: 0%;"
                                     aria-valuemin="0"
                                     aria-valuemax="100"
                                     aria-valuenow="0">
                                </div>
                            </div>
                        </div>

                        <!-- Matching and Missing Skills -->
                        <div class="row g-3 mb-4">

                            <div class="col-md-6">
                                <div class="card h-100 border-success">

                                    <div class="card-header
                                                bg-success-subtle">
                                        <h6 class="mb-0">
                                            Matching Skills
                                        </h6>
                                    </div>

                                    <div class="card-body">
                                        <ul id="matchingSkillsList"
                                            class="list-group
                                                   list-group-flush">
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <div class="card h-100 border-warning">

                                    <div class="card-header
                                                bg-warning-subtle">
                                        <h6 class="mb-0">
                                            Potential Skill Gaps
                                        </h6>
                                    </div>

                                    <div class="card-body">
                                        <ul id="missingSkillsList"
                                            class="list-group
                                                   list-group-flush">
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Suggestions -->
                        <div class="card mb-4">

                            <div class="card-header">
                                <h6 class="mb-0">
                                    Resume Improvement Suggestions
                                </h6>
                            </div>

                            <div class="card-body">
                                <ul id="suggestionsList"
                                    class="list-group list-group-flush">
                                </ul>
                            </div>
                        </div>

                        <!-- Overall Feedback -->
                        <div class="card mb-3">

                            <div class="card-header">
                                <h6 class="mb-0">
                                    Overall Feedback
                                </h6>
                            </div>

                            <div class="card-body">
                                <p id="overallFeedback"
                                   class="mb-0"
                                   style="white-space: pre-wrap;
                                          overflow-wrap: anywhere;">
                                </p>
                            </div>
                        </div>

                        <div id="modalSaveStatus"
                             class="small text-muted"
                             role="status"
                             aria-live="polite"></div>

                    </div>

                    <!-- Popup Footer -->
                    <div class="border-top p-3
                                d-flex justify-content-end">

                        <button id="closeResultsButton"
                                type="button"
                                class="btn btn-primary px-4">
                            Close Results
                        </button>
                    </div>

                </div>
            </dialog>
        `;

        // Style dialog backdrop
        const style = document.createElement("style");
        style.textContent = `
            #analysisResultsModal::backdrop {
                background: rgba(12, 20, 35, 0.68);
                backdrop-filter: blur(3px);
            }
        `;
        container.appendChild(style);

        // Populate uploaded resumes
        const resumeSelect =
            container.querySelector("#analyzerResume");

        resumes.forEach(resume => {
            const option = document.createElement("option");
            option.value = resume.id;
            option.textContent =
                resume.name || "Unnamed Resume";

            resumeSelect.appendChild(option);
        });

        // Populate saved applications
        const applicationSelect =
            container.querySelector("#analyzerApplication");

        applications.forEach(application => {
            const option = document.createElement("option");

            option.value = application.id;
            option.textContent =
                `${application.company || "Unknown Company"} - ` +
                `${application.position || "Unknown Position"}`;

            applicationSelect.appendChild(option);
        });

        this.renderAnalysisHistory(
            container.querySelector("#analysisHistoryList")
        );

        return container;
    }

    attachEvents() {

        const resumeSelect =
            document.getElementById("analyzerResume");

        const applicationSelect =
            document.getElementById("analyzerApplication");

        const jobDescription =
            document.getElementById("analyzerJobDescription");

        const previewButton =
            document.getElementById("previewResumeButton");

        const analyzeButton =
            document.getElementById("analyzeResumeButton");

        const previewStatus =
            document.getElementById("previewStatus");

        const analysisStatus =
            document.getElementById("analysisStatus");

        const previewContainer =
            document.getElementById("resumePreviewContainer");

        const previewText =
            document.getElementById("resumePreviewText");

        const refreshButton =
            document.getElementById("refreshHistoryButton");

        const historyStatus =
            document.getElementById("historyStatus");

        const modal =
            document.getElementById("analysisResultsModal");

        // Close popup buttons
        const closeModal = () => {
            if (modal.open) {
                modal.close();
            }
        };

        document.getElementById(
            "closeResultsButton"
        ).onclick = closeModal;

        document.getElementById(
            "closeResultsIcon"
        ).onclick = closeModal;

        // Enable Analyze when both inputs are ready
        const updateAnalyzeButton = () => {

            const ready =
                !this.isExtracting &&
                !this.isAnalyzing &&
                this.extractedResumeText.length > 0 &&
                this.extractedResumeId === resumeSelect.value &&
                jobDescription.value.trim().length > 0;

            analyzeButton.disabled = !ready;
        };

        const clearStatus = () => {
            analysisStatus.textContent = "";
        };

        resumeSelect.onchange = () => {

            this.requestVersion++;

            this.extractedResumeText = "";
            this.extractedResumeId = "";

            previewText.textContent = "";
            previewStatus.textContent = "";

            previewContainer.classList.add("d-none");

            clearStatus();
            updateAnalyzeButton();
        };

        applicationSelect.onchange = () => {

            const selectedId = applicationSelect.value;

            if (!selectedId) {
                jobDescription.value = "";
            } else {
                const application = this.applications.find(
                    app => app.id === selectedId
                );

                jobDescription.value =
                    application?.jobDescription || "";
            }

            clearStatus();
            updateAnalyzeButton();
        };

        jobDescription.oninput = () => {
            clearStatus();
            updateAnalyzeButton();
        };

        // Extract PDF text
        previewButton.onclick = async () => {

            const resumeId = resumeSelect.value;

            if (!resumeId) {
                alert("Please select a resume first.");
                return;
            }

            if (this.isExtracting || this.isAnalyzing) {
                return;
            }

            const version = ++this.requestVersion;

            this.isExtracting = true;
            this.extractedResumeText = "";
            this.extractedResumeId = "";

            previewButton.disabled = true;
            previewButton.textContent = "Extracting Text...";

            previewStatus.textContent = "Reading PDF...";
            previewStatus.className =
                "small mb-3 text-muted";

            previewText.textContent = "";
            previewContainer.classList.add("d-none");

            updateAnalyzeButton();

            try {

                const extractedText =
                    await this.controller.extractResumeText(
                        resumeId
                    );

                if (
                    !this.isActive ||
                    version !== this.requestVersion ||
                    resumeSelect.value !== resumeId
                ) {
                    return;
                }

                this.extractedResumeText = extractedText;
                this.extractedResumeId = resumeId;

                previewText.textContent = extractedText;
                previewContainer.classList.remove("d-none");

                previewStatus.textContent =
                    `Successfully extracted ${extractedText.length} characters.`;

                previewStatus.className =
                    "small mb-3 text-success";

            } catch (error) {

                console.error("PDF extraction failed:", error);

                if (
                    this.isActive &&
                    version === this.requestVersion
                ) {
                    previewStatus.textContent =
                        "Error: " + error.message;

                    previewStatus.className =
                        "small mb-3 text-danger";
                }

            } finally {

                this.isExtracting = false;

                if (this.isActive) {
                    previewButton.disabled = false;
                    previewButton.textContent =
                        "Preview Resume Text";

                    updateAnalyzeButton();
                }
            }
        };

        // Run Gemini analysis
        analyzeButton.onclick = async () => {

            const resumeText = this.extractedResumeText;
            const description = jobDescription.value.trim();

            const resumeId = resumeSelect.value;
            const applicationId = applicationSelect.value;

            if (
                this.isExtracting ||
                this.isAnalyzing ||
                !resumeText ||
                !description ||
                resumeId !== this.extractedResumeId
            ) {
                alert(
                    "Please extract a resume and enter a job description."
                );
                return;
            }

            const selectedResume = this.resumes.find(
                resume => resume.id === resumeId
            );

            const selectedApplication = this.applications.find(
                app => app.id === applicationId
            );

            const version = ++this.requestVersion;

            this.isAnalyzing = true;

            analyzeButton.disabled = true;
            analyzeButton.textContent = "Analyzing...";

            previewButton.disabled = true;
            resumeSelect.disabled = true;
            applicationSelect.disabled = true;
            jobDescription.disabled = true;

            analysisStatus.textContent =
                "Gemini is analyzing your resume...";

            analysisStatus.className =
                "small mt-3 text-muted";

            try {

                const analysis =
                    await this.controller.analyzeResume(
                        resumeText,
                        description
                    );

                if (
                    !this.isActive ||
                    version !== this.requestVersion
                ) {
                    return;
                }

                // NEW: Display results in popup
                const analysisTitle = selectedApplication
                    ? `${selectedApplication.company} - ${selectedApplication.position}`
                    : "Custom Job Description";

                this.displayAnalysisResults(
                    analysis,
                    analysisTitle,
                    selectedResume?.name || "Unnamed Resume"
                );

                analysisStatus.textContent =
                    "Analysis complete. Saving to Firestore...";

                const analysisData = {
                    resumeId,
                    resumeName:
                        selectedResume?.name || "Unnamed Resume",

                    applicationId,

                    company:
                        selectedApplication?.company || "",

                    position:
                        selectedApplication?.position || "",

                    jobDescription: description,

                    matchScore: analysis.matchScore,
                    matchingSkills: analysis.matchingSkills,
                    missingSkills: analysis.missingSkills,
                    suggestions: analysis.suggestions,
                    overallFeedback: analysis.overallFeedback
                };

                try {

                    await this.controller.saveAnalysis(
                        analysisData
                    );

                    const refreshedAnalyses =
                        await this.controller.getAnalyses();

                    if (
                        this.isActive &&
                        version === this.requestVersion
                    ) {
                        this.analyses = refreshedAnalyses;
                        this.renderAnalysisHistory();

                        analysisStatus.textContent =
                            "Analysis completed and saved to Firestore.";

                        analysisStatus.className =
                            "small mt-3 text-success";

                        const saveStatus =
                            document.getElementById(
                                "modalSaveStatus"
                            );

                        if (saveStatus) {
                            saveStatus.textContent =
                                "Analysis saved to history.";

                            saveStatus.className =
                                "small text-success";
                        }
                    }

                } catch (saveError) {

                    console.error(
                        "Analysis history save failed:",
                        saveError
                    );

                    if (this.isActive) {
                        analysisStatus.textContent =
                            "Analysis completed, but history saving " +
                            "or refreshing failed.";

                        analysisStatus.className =
                            "small mt-3 text-warning";

                        const saveStatus =
                            document.getElementById(
                                "modalSaveStatus"
                            );

                        if (saveStatus) {
                            saveStatus.textContent =
                                "Could not confirm history was saved.";

                            saveStatus.className =
                                "small text-warning";
                        }
                    }
                }

            } catch (error) {

                console.error(
                    "Gemini analysis failed:",
                    error
                );

                if (
                    this.isActive &&
                    version === this.requestVersion
                ) {
                    analysisStatus.textContent =
                        "Analysis failed: " + error.message;

                    analysisStatus.className =
                        "small mt-3 text-danger";
                }

            } finally {

                this.isAnalyzing = false;

                if (this.isActive) {

                    analyzeButton.textContent =
                        "Analyze Resume";

                    previewButton.disabled = false;
                    resumeSelect.disabled = false;
                    applicationSelect.disabled = false;
                    jobDescription.disabled = false;

                    updateAnalyzeButton();
                }
            }
        };

        // Refresh analysis history
        refreshButton.onclick = async () => {

            refreshButton.disabled = true;

            historyStatus.textContent =
                "Loading analysis history...";

            try {

                const refreshedAnalyses =
                    await this.controller.getAnalyses();

                if (!this.isActive) return;

                this.analyses = refreshedAnalyses;
                this.renderAnalysisHistory();

                historyStatus.textContent =
                    "History is up to date.";

                historyStatus.className =
                    "small mb-3 text-success";

            } catch (error) {

                console.error("History refresh failed:", error);

                if (this.isActive) {
                    historyStatus.textContent =
                        "Unable to refresh history.";

                    historyStatus.className =
                        "small mb-3 text-danger";
                }

            } finally {
                refreshButton.disabled = false;
            }
        };

        updateAnalyzeButton();
    }

    // Display results in centered popup
    displayAnalysisResults(
        analysis,
        title = "AI Resume Analysis",
        resumeName = ""
    ) {

        if (
            !analysis ||
            typeof analysis.matchScore !== "number" ||
            !Number.isFinite(analysis.matchScore)
        ) {
            throw new Error("Invalid analysis response.");
        }

        const modal =
            document.getElementById("analysisResultsModal");

        if (!modal) return;

        const score = Math.max(
            0,
            Math.min(100, analysis.matchScore)
        );

        document.getElementById(
            "resultsModalSubtitle"
        ).textContent = resumeName
            ? `${title} | Resume: ${resumeName}`
            : title;

        document.getElementById(
            "matchScoreText"
        ).textContent = `${score}%`;

        const scoreBar =
            document.getElementById("matchScoreBar");

        scoreBar.style.width = `${score}%`;

        scoreBar.setAttribute(
            "aria-valuenow",
            String(score)
        );

        // Safely display AI-generated list items
        const populateList = (elementId, items) => {

            const list = document.getElementById(elementId);
            list.replaceChildren();

            if (!Array.isArray(items) || items.length === 0) {
                const item = document.createElement("li");
                item.className = "list-group-item";
                item.textContent = "None identified.";
                list.appendChild(item);
                return;
            }

            items.forEach(value => {
                const item = document.createElement("li");
                item.className = "list-group-item";
                item.textContent = String(value);
                list.appendChild(item);
            });
        };

        populateList(
            "matchingSkillsList",
            analysis.matchingSkills
        );

        populateList(
            "missingSkillsList",
            analysis.missingSkills
        );

        populateList(
            "suggestionsList",
            analysis.suggestions
        );

        document.getElementById(
            "overallFeedback"
        ).textContent = analysis.overallFeedback || "";

        document.getElementById(
            "modalSaveStatus"
        ).textContent = "";

        // Open popup over the existing page
        if (!modal.open) {
            modal.showModal();
        }
    }

    // Display saved analyses
    renderAnalysisHistory(container = null) {

        const historyList = container ||
            document.getElementById("analysisHistoryList");

        if (!historyList) return;

        historyList.replaceChildren();

        if (this.analyses.length === 0) {

            const empty = document.createElement("p");
            empty.className = "text-muted mb-0";

            empty.textContent =
                "No saved analyses yet.";

            historyList.appendChild(empty);
            return;
        }

        this.analyses.forEach(analysis => {

            const card = document.createElement("div");
            card.className = "border rounded p-3 mb-3";

            const layout = document.createElement("div");
            layout.className =
                "d-flex justify-content-between " +
                "align-items-center gap-3 flex-wrap";

            const info = document.createElement("div");

            const application = this.applications.find(
                app => app.id === analysis.applicationId
            );

            const company =
                analysis.company || application?.company || "";

            const position =
                analysis.position || application?.position || "";

            const analysisTitle = company || position
                ? `${company || "Unknown Company"} - ` +
                  `${position || "Unknown Position"}`
                : "Custom Job Description";

            const title = document.createElement("h6");
            title.className = "mb-1";
            title.textContent = analysisTitle;

            const resumeName = document.createElement("p");
            resumeName.className = "text-muted small mb-1";

            resumeName.textContent =
                `Resume: ${analysis.resumeName || "Unnamed Resume"}`;

            const dateText = document.createElement("p");
            dateText.className = "text-muted small mb-0";

            const savedDate = analysis.createdAt?.toDate?.();

            dateText.textContent = savedDate
                ? `Analyzed: ${savedDate.toLocaleString()}`
                : "Analysis date unavailable";

            info.appendChild(title);
            info.appendChild(resumeName);
            info.appendChild(dateText);

            const actions = document.createElement("div");
            actions.className =
                "d-flex align-items-center gap-2 flex-wrap";

            const score = document.createElement("span");
            score.className = "badge bg-primary fs-6";

            score.textContent =
                `${analysis.matchScore ?? "N/A"}%`;

            // View previous analysis in popup
            const viewButton =
                document.createElement("button");

            viewButton.type = "button";
            viewButton.className =
                "btn btn-outline-primary btn-sm";

            viewButton.textContent = "View Analysis";

            viewButton.onclick = () => {
                this.displayAnalysisResults(
                    analysis,
                    analysisTitle,
                    analysis.resumeName || "Unnamed Resume"
                );
            };

            // Delete history entry
            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className =
                "btn btn-outline-danger btn-sm";

            deleteButton.textContent = "Delete";

            deleteButton.onclick = async () => {

                const confirmed = confirm(
                    "Delete this saved resume analysis? " +
                    "This cannot be undone."
                );

                if (!confirmed) return;

                deleteButton.disabled = true;
                deleteButton.textContent = "Deleting...";

                const status =
                    document.getElementById("historyStatus");

                try {

                    await this.controller.deleteAnalysis(
                        analysis.id
                    );

                    if (!this.isActive) return;

                    this.analyses = this.analyses.filter(
                        item => item.id !== analysis.id
                    );

                    this.renderAnalysisHistory();

                    status.textContent =
                        "Analysis deleted successfully.";

                    status.className =
                        "small mb-3 text-success";

                } catch (error) {

                    console.error(
                        "Failed to delete analysis:",
                        error
                    );

                    if (this.isActive) {
                        status.textContent =
                            "Unable to delete analysis.";

                        status.className =
                            "small mb-3 text-danger";
                    }

                    deleteButton.disabled = false;
                    deleteButton.textContent = "Delete";
                }
            };

            actions.appendChild(score);
            actions.appendChild(viewButton);
            actions.appendChild(deleteButton);

            layout.appendChild(info);
            layout.appendChild(actions);

            card.appendChild(layout);
            historyList.appendChild(card);
        });
    }

    async onLeave() {

        this.isActive = false;
        this.requestVersion++;

        this.extractedResumeText = "";
        this.extractedResumeId = "";

        const modal =
            document.getElementById("analysisResultsModal");

        if (modal?.open) {
            modal.close();
        }
    }
}
