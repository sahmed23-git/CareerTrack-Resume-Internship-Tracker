
import { HomeModel } from "../model/HomeModel.js";

export const glHomeModel = new HomeModel();

export class HomeController {

    view = null;
    model = null;

    constructor() {
        this.model = glHomeModel;
    }

    setView(view) {
        this.view = view;
    }

    // Get dashboard statistics from the Model
    async getDashboardStats() {
        try {
            return await this.model.getDashboardStats();

        } catch (error) {
            console.error("Error loading dashboard statistics:", error);
            throw error;
        }
    }
}
