
# CareerTrack — Resume & Internship Tracker

**CMSC 4373 — Final Project**

CareerTrack is a web application designed to help students organize internship applications, manage resumes, and evaluate how well their resumes match job descriptions using AI.

The application combines an internship tracking system with Firebase cloud services and Gemini AI-powered resume analysis.

## Live Application

**Website:** https://sahmed23-cmsc4373.web.app

## Main Features

### 1. Application Tracking
- Add, edit, view, and delete internship applications.
- Track applications through five stages: Saved, Applied, Interview, Offer, and Rejected.
- Search applications by company or position.
- Filter by application status.
- Sort application records.
- Associate uploaded resumes with specific applications.

### 2. Kanban Board
- Switch between table and Kanban views.
- Organize applications by their current status.
- Drag and drop cards to update application statuses.
- Manage applications directly from the board.

### 3. Dashboard Analytics
- View application totals and status breakdowns.
- Monitor upcoming application deadlines.
- Review weekly application activity.
- View interview and offer statistics.
- Track resume analysis scores and recent AI activity.

### 4. Resume Manager
- Upload and manage PDF resumes.
- Store PDF files using Firebase Cloud Storage.
- Save resume information in Cloud Firestore.
- View uploaded PDF documents.
- Delete resumes when no longer needed.
- Associate resumes with internship applications.

### 5. AI Resume Analyzer
- Extract text from uploaded PDF resumes.
- Compare resumes against job descriptions using Google Gemini.
- Generate resume match scores.
- Identify matching and missing skills.
- Receive suggestions for improving resume relevance.
- Analyze one resume or compare multiple resumes.
- Rank compared resumes by their match scores.
- Save and review previous analyses.

AI scores are estimates of resume-to-job-description relevance. They are not official applicant tracking system (ATS) scores or hiring predictions.

### 6. Authentication and Data Security
- Create an account using Firebase Authentication.
- Log in and log out securely.
- Store application records under the authenticated user's account.
- Restrict access to private Firestore documents using security rules.
- Restrict uploaded PDF access using Firebase Storage rules.
- Access Gemini through a server-side Firebase Cloud Function.

## Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | HTML, Vanilla JavaScript, Bootstrap 5 |
| Architecture | Model-View-Controller (MVC), Single-Page Application (SPA) |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| File Storage | Firebase Cloud Storage |
| Backend | Firebase Cloud Functions, Node.js |
| AI | Google Gemini API |
| PDF Processing | PDF.js |
| Hosting | Firebase Hosting |
| Version Control | Git and GitHub |

## Application Architecture

CareerTrack follows the Model-View-Controller (MVC) architectural pattern.

**Models**
Handle application data, Firestore operations, resume storage, PDF processing, and AI service communication.

**Views**
Create and update interface elements, display application data, and handle user interactions.

**Controllers**
Coordinate between models and views, process application actions, and manage business logic.

**SPA Router**
Handles navigation between application pages without requiring a complete page reload.

The application uses native JavaScript modules and Bootstrap without introducing an additional frontend framework.

## Firebase Data Organization

Application information is stored in user-specific Firestore collections:

```text
users/
  {userId}/
    applications/
      {applicationId}
    resumes/
      {resumeId}
    analyses/
      {analysisId}
```

Uploaded PDF files use the following Cloud Storage organization:

```text
resumes/
  {userId}/
    {fileName}.pdf
```

Firebase security rules restrict access based on the authenticated user's UID.

## AI Integration

CareerTrack uses a Firebase Cloud Function named `analyzeResume` to communicate with Google's Gemini API.

The analysis workflow is:

1. A user selects an uploaded resume.
2. The application retrieves and extracts PDF text.
3. The user provides or selects a job description.
4. The frontend calls the authenticated Firebase Cloud Function.
5. The Cloud Function sends the resume and job description to Gemini.
6. Gemini returns structured analysis results.
7. The application displays the results and allows the user to save them.

The Gemini API key is stored in Google Cloud Secret Manager rather than exposed in frontend source code.

## Running the Project Locally

### Prerequisites
- Node.js and npm
- Firebase CLI
- Access to an appropriately configured Firebase project
- A configured Gemini API key for the Cloud Function

### Installation

Clone the repository:

```bash
git clone -b final-project https://github.com/sahmed23-git/sahmed23-project-cmsc4373.git
cd sahmed23-project-cmsc4373
```

Install Cloud Functions dependencies:

```bash
cd functions
npm install
cd ..
```

Authenticate with Firebase:

```bash
firebase login
```

Select your authorized Firebase project:

```bash
firebase use
```

Configure the `GEMINI_API_KEY` secret for the Cloud Function. For local Functions emulator use, provide the secret through the Firebase-supported local secret configuration.

Start the local emulators:

```bash
firebase emulators:start
```

Open the local Hosting URL shown in the terminal.

**Note:** Local execution requires a compatible Firebase project, Authentication configuration, database and Storage permissions, and access to the required backend services. Do not commit API keys or private credentials to GitHub.

## User Guide

### Creating an Account
1. Open the CareerTrack website.
2. Select the account creation option.
3. Enter the requested account information.
4. Create the account and log in.

### Tracking an Internship
1. Navigate to Applications.
2. Select Add Application.
3. Enter the company, position, and relevant details.
4. Select an application status.
5. Save the application.
6. Edit or update it as your application progresses.

### Using the Kanban Board
1. Open Applications.
2. Switch to the Kanban view.
3. Locate an application under its current status.
4. Drag the application card to another status column.
5. Verify the updated status.

### Uploading a Resume
1. Open Resume Manager.
2. Select a PDF resume smaller than 10 MB.
3. Upload the PDF.
4. Use View PDF to review it.
5. Delete the resume if it is no longer needed.

### Analyzing a Resume
1. Open AI Resume Analyzer.
2. Select an uploaded resume.
3. Enter a job description or select one from a saved application.
4. Start the analysis.
5. Review the match score, skills, feedback, and suggestions.
6. Save the analysis if desired.

### Comparing Resumes
1. Open AI Resume Analyzer.
2. Switch to comparison mode.
3. Select two or three uploaded resumes.
4. Provide a job description.
5. Run the comparison.
6. Review the ranked results and feedback.

## Testing the Application

**Production URL:** https://sahmed23-cmsc4373.web.app

A reviewer can test the application by creating a separate account and using sample internship applications, sample PDF resumes, and a sample job description.

For an instructor-provided test account, credentials should be supplied separately through an approved private course submission channel rather than committed to this public-facing README.

Recommended testing workflow:

1. Log in or create an account.
2. Add a sample internship application.
3. Search for the application and update its status.
4. Switch to Kanban view and move its card.
5. Upload a sample PDF resume.
6. Associate the resume with an application.
7. Run an AI resume analysis.
8. Compare two resumes.
9. Review the dashboard and analysis history.
10. Log out and verify private data is no longer displayed.

## Security Considerations

- Firebase Authentication is required for private application data.
- Firestore security rules restrict user-specific documents.
- Storage security rules restrict authenticated PDF operations by user UID.
- AI requests are routed through a server-side Cloud Function.
- Private Gemini credentials are excluded from source control.
- Firebase download URLs containing access tokens should not be shared publicly.

## AI-Assisted Development Disclosure

AI coding assistants were used during development to help generate, troubleshoot, review, and improve portions of the application's implementation.

The project includes developer-directed integration and testing of MVC architecture, Firebase services, frontend interactions, and Gemini AI functionality. The application code and functionality should be reviewed alongside the code walkthrough video.

## Project Repository

https://github.com/sahmed23-git/sahmed23-project-cmsc4373

**Branch:** `final-project`
