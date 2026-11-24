
import { currentUser } from "../controller/firebase_auth.js";

export class ProfileModel {

    // Retrieve the authenticated user's information
    getProfile() {

        if (!currentUser) {
            throw new Error("User is not logged in.");
        }

        return {
            email: currentUser.email,
            uid: currentUser.uid
        };
    }
}
