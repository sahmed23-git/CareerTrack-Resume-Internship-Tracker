
import { ProfileModel } from "../model/ProfileModel.js";

export class ProfileController {

    model = null;
    view = null;

    constructor() {
        this.model = new ProfileModel();
    }

    setView(view) {
        this.view = view;
    }

    // Retrieve profile information from the Model
    getProfile() {
        return this.model.getProfile();
    }
}
