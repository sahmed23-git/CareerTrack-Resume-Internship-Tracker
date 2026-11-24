
import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword

} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";

import { app } from "./firebase_core.js";
import { router } from "./app.js";
import { glHomeModel } from "./HomeController.js";

const auth = getAuth(app);

export let currentUser = null;

// Track authentication state changes
let authVersion = 0;

// Login
export async function loginFirebase(email, password) {

    await signInWithEmailAndPassword(
        auth,
        email,
        password
    );
}

// Logout
export async function logoutFirebase() {

    await signOut(auth);
}

// Monitor Firebase authentication
onAuthStateChanged(auth, async (user) => {

    const version = ++authVersion;

    currentUser = user;

    const loginDiv =
        document.getElementById("loginDiv");

    const createAccountDiv =
        document.getElementById("CreateAccountDiv");

    const navMenu =
        document.getElementById("navMenuContainer");

    const spaRoot =
        document.getElementById("spaRoot");

    // Immediately hide previous authenticated content
    spaRoot.classList.remove("d-block");
    spaRoot.classList.add("d-none");

    navMenu.classList.remove("d-block");
    navMenu.classList.add("d-none");

    try {

        // Deactivate the previous View
        await router.clearCurrentView();

        // Ignore outdated authentication events
        if (version !== authVersion) {
            return;
        }

        // Clear previous user data
        spaRoot.replaceChildren();

        glHomeModel.reset();

        if (user) {

            console.log(
                "AuthStateChanged: User logged in"
            );

            loginDiv.classList.remove("d-block");
            loginDiv.classList.add("d-none");

            createAccountDiv.classList.remove("d-block");
            createAccountDiv.classList.add("d-none");

            navMenu.classList.remove("d-none");
            navMenu.classList.add("d-block");

            spaRoot.classList.remove("d-none");
            spaRoot.classList.add("d-block");

            document.forms.loginForm.reset();

            document.forms.createAccountForm.reset();

            await router.navigate(
                window.location.pathname
            );

        } else {

            console.log(
                "AuthStateChanged: User logged out"
            );

            loginDiv.classList.remove("d-none");
            loginDiv.classList.add("d-block");

            createAccountDiv.classList.remove("d-block");
            createAccountDiv.classList.add("d-none");

            document.forms.loginForm.reset();

            document.forms.createAccountForm.reset();
        }

    } catch (error) {

        console.error(
            "Authentication state update failed:",
            error
        );
    }
});

// Create a new account
export async function createAccount(email, password) {

    await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );
}
