import axiosInstance from "../axios";

const GlobalServices = {
    getGlobalStats: async () => {
        try {
            const response = await axiosInstance.get('/dashboard/stats');
            return response.data;
        } catch (error) {
            console.error(
                'Get global stats error:',
                error.response?.data || error.message
            );
            throw error;
        }
    },
    getMySummary: async () => {
        try {
            const response = await axiosInstance.get('/dashboard/mysummary');
            return response.data;
        } catch (error) {
            console.error(
                'Get my summary error:',
                error.response?.data || error.message
            );
            throw error;
        }
    },
};

export default GlobalServices;
