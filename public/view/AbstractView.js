
import { currentUser } from "../controller/firebase_auth.js";

// Common superclass for all view classes
export class AbstractView {

    parentElement = document.getElementById("spaRoot");

    viewActive = false;

    renderVersion = 0;

    constructor() {

        if (new.target === AbstractView) {

            throw new TypeError(
                "Cannot instantiate AbstractView directly"
            );
        }
    }

    // Activate the View
    activate() {

        this.viewActive = true;
    }

    // Deactivate the View and invalidate pending renders
    deactivate() {

        this.viewActive = false;

        this.renderVersion++;
    }

    // Called when the View is mounted
    async onMount() {

        throw new Error(
            "onMount method must be implemented"
        );
    }

    // Update the View to reflect the updated Model
    async render() {

        // Do not render an inactive View
        if (!this.viewActive) {
            return;
        }

        if (!currentUser) {

            this.parentElement.innerHTML =
                "<h1>Access Denied</h1>";

            return;
        }

        // Capture the current authenticated user
        const userId = currentUser.uid;

        // Identify the current render request
        const version = ++this.renderVersion;

        // Retrieve updated View elements
        const elements = await this.updateView();

        // Prevent outdated or unauthorized rendering
        if (
            !this.viewActive ||
            version !== this.renderVersion ||
            !currentUser ||
            currentUser.uid !== userId
        ) {
            return;
        }

        // Replace SPA content only after validation
        this.parentElement.replaceChildren(elements);

        // Attach event listeners
        this.attachEvents();
    }

    async updateView() {

        throw new Error(
            "updateView method must be implemented"
        );
    }

    attachEvents() {

        throw new Error(
            "attachEvents method must be implemented"
        );
    }

    // Called when the View is unmounted
    async onLeave() {

        throw new Error(
            "onLeave method must be implemented"
        );
    }
}
