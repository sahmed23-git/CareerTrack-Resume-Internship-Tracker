
export class Router {

    routes = null;
    currentView = null;

    // Track the latest navigation request
    navigationId = 0;

    constructor(routes) {
        this.routes = routes;

        window.onpopstate = () => {
            this.#loadRoute(window.location.pathname);
        };
    }

    async navigate(path) {
        window.history.pushState(null, null, path);
        await this.#loadRoute(path);
    }

    async #loadRoute(path) {

        // Identify this navigation request
        const navigationId = ++this.navigationId;

        let matchedRoute = this.routes.find(
            route => route.path === path
        );

        if (!matchedRoute) {
            console.error("Route not found for path", path);
            matchedRoute = this.routes[0];
            window.history.replaceState(null, null, matchedRoute.path);
        }

        const controller = new matchedRoute.controller();
        const view = new matchedRoute.view(controller);

        controller.setView(view);

        // Leave the previous view
        if (this.currentView) {
            await this.currentView.onLeave();
        }

        // Stop if another navigation started
        if (navigationId !== this.navigationId) {
            return;
        }

        this.currentView = view;

        await view.onMount();

        // Stop outdated navigation requests
        if (navigationId !== this.navigationId) {
            return;
        }

        await view.render();
    }
}
