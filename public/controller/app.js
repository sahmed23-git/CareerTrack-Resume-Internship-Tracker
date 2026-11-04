
import { HomeView } from '../view/HomeView.js';
import { ProfileView } from '../view/ProfileView.js';
import { HomeController } from './HomeController.js';
import { ProfileController } from './ProfileController.js';

import { Router } from './Router.js';

import {
    loginFirebase,
    logoutFirebase,
    createAccount
} from './firebase_auth.js';

import {
    startSpinner,
    stopSpinner
} from '../view/util.js';

import { ApplicationView } from '../view/ApplicationView.js';
import { ApplicationController } from './ApplicationController.js';

import { ResumeView } from '../view/ResumeView.js';
import { ResumeController } from './ResumeController.js';

// NEW: AI Resume Analyzer imports
import { AnalyzerView } from '../view/AnalyzerView.js';
import { AnalyzerController } from './AnalyzerController.js';

// Application title
document.getElementById("appHeader").textContent = "CareerTrack";
document.title = "CareerTrack - Resume & Internship Tracker";

// SPA Routes
const routes = [
    {
        path: '/',
        view: HomeView,
        controller: HomeController
    },
    {
        path: '/applications',
        view: ApplicationView,
        controller: ApplicationController
    },
    {
        path: '/resumes',
        view: ResumeView,
        controller: ResumeController
    },

    // NEW: Analyzer route
    {
        path: '/analyzer',
        view: AnalyzerView,
        controller: AnalyzerController
    },

    {
        path: '/profile',
        view: ProfileView,
        controller: ProfileController
    }
];

// Initialize Router
export const router = new Router(routes);

// Navigate to current URL
router.navigate(window.location.pathname);

// Navbar navigation
const menuItems = document.querySelectorAll('a[data-path]');

menuItems.forEach(item => {
    item.onclick = function(e) {
        e.preventDefault();

        const path = item.getAttribute('data-path');
        router.navigate(path);
    };
});

// Login form
document.forms.loginForm.onsubmit = async function(e) {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    startSpinner();

    try {
        await loginFirebase(email, password);

        console.log('User logged in', email);

    } catch (error) {
        console.error('Error logging in', error);

        alert(
            'Sign in failed: ' +
            error.code + ', ' + error.message
        );

    } finally {
        stopSpinner();
    }
};

// Logout button
document.getElementById("logoutButton").onclick =
    async function(e) {

        e.preventDefault();

        startSpinner();

        try {
            await logoutFirebase();

            console.log('User logged out');

        } catch (error) {
            console.error('Error logging out', error);

            alert(
                'Sign out failed: ' +
                error.code + ', ' + error.message
            );

        } finally {
            stopSpinner();
        }
    };

// Create account form
document.forms.createAccountForm.onsubmit =
    async function(e) {

        e.preventDefault();

        const email = e.target.email.value;
        const emailConfirm = e.target.emailConfirm.value;

        if (email !== emailConfirm) {
            alert('Emails do not match');
            return;
        }

        const password = e.target.password.value;

        startSpinner();

        try {
            await createAccount(email, password);

            document.getElementById(
                'CreateAccountDiv'
            ).classList.replace('d-block', 'd-none');

        } catch (error) {
            console.error('Error creating account', error);

            alert(
                'Create Account failed: ' +
                error.code + ', ' + error.message
            );

        } finally {
            stopSpinner();
        }
    };

// Show create account form
document.getElementById('goToCreateAccount').onclick =
    function(e) {

        e.preventDefault();

        document.getElementById(
            'loginDiv'
        ).classList.replace('d-block', 'd-none');

        document.getElementById(
            'CreateAccountDiv'
        ).classList.replace('d-none', 'd-block');

        document.forms.createAccountForm.reset();
    };

// Return to login form
document.getElementById('goToLogin').onclick =
    function(e) {

        e.preventDefault();

        document.getElementById(
            'CreateAccountDiv'
        ).classList.replace('d-block', 'd-none');

        document.getElementById(
            'loginDiv'
        ).classList.replace('d-none', 'd-block');
    };
