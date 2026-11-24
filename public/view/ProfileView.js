
import { AbstractView } from "./AbstractView.js";

export class ProfileView extends AbstractView {

    controller = null;

    constructor(controller) {
        super();
        this.controller = controller;
    }

    async onMount() {
        console.log("ProfileView.onMount() called");
    }

    async updateView() {

        console.log("ProfileView.updateView() called");

        const viewWrapper = document.createElement("div");

        // Retrieve user information through the Controller
        const profile = this.controller.getProfile();

        viewWrapper.innerHTML = `
            <h1>Profile View</h1>
            <p>Welcome to the profile page!</p>
            <p id="profileEmail"></p>
            <p id="profileUid"></p>
        `;

        // Safely display user information
        viewWrapper.querySelector("#profileEmail").textContent =
            `User Email: ${profile.email}`;

        viewWrapper.querySelector("#profileUid").textContent =
            `User UID: ${profile.uid}`;

        return viewWrapper;
    }

    attachEvents() {
        console.log("ProfileView.attachEvents() called");
    }

    async onLeave() {
        console.log("ProfileView.onLeave() called");
    }
}
