
export class Router {

    routes = null;
    currentView = null;

    // Track the latest navigation request
    navigationId = 0;

    constructor(routes) {
        this.routes = routes;

        window.onpopstate = () => {
            this.#loadRoute(window.location.pathname)
                .catch(error => {
                    console.error("Navigation failed:", error);
                });
        };
    }

    async navigate(path) {

        // Avoid duplicate browser history entries
        if (window.location.pathname !== path) {
            window.history.pushState(null, null, path);
        }

        await this.#loadRoute(path);
    }

    // Cancel outstanding navigation and deactivate the View
    async clearCurrentView() {

        this.navigationId++;

        const previousView = this.currentView;

        this.currentView = null;

        if (previousView) {

            previousView.deactivate();

            await previousView.onLeave();
        }
    }

    async #loadRoute(path) {

        const navigationId = ++this.navigationId;

        let matchedRoute = this.routes.find(
            route => route.path === path
        );

        if (!matchedRoute) {

            console.error("Route not found for path", path);

            matchedRoute = this.routes[0];

            window.history.replaceState(
                null,
                null,
                matchedRoute.path
            );
        }

        const previousView = this.currentView;

        this.currentView = null;

        // Deactivate the previous View
        if (previousView) {

            previousView.deactivate();

            await previousView.onLeave();
        }

        // Stop outdated navigation requests
        if (navigationId !== this.navigationId) {
            return;
        }

        const controller = new matchedRoute.controller();

        const view = new matchedRoute.view(controller);

        controller.setView(view);

        this.currentView = view;

        view.activate();

        await view.onMount();

        if (navigationId !== this.navigationId) {
            view.deactivate();
            return;
        }

        await view.render();
    }
}
