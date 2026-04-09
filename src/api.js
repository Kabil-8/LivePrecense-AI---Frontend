import axios from 'axios';

// Replace with your actual backend URL
const API_BASE_URL = 'http://127.0.0.1:8000/api/'; 

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to attach Authorization token (assuming a login system provides it)
api.interceptors.request.use(config => {
    const token = localStorage.getItem('access_token'); // Or wherever you store your token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// Interceptor to handle token expiration or 401 Unauthorized globally
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            console.log("Unauthorized, redirecting to login or refreshing token...");
            // Example: Redirect to login page or trigger token refresh flow
            // window.location.href = '/login'; 
        }
        return Promise.reject(error);
    }
);


// --- HR Metrics API Calls (from previous example, retained for completeness) ---
export const getDashboardMetrics = (startDate, endDate) => {
    return api.get('/hr-metrics/dashboard/', {
        params: {
            start_date: startDate,
            end_date: endDate
        }
    });
};

export const triggerMetricsCalculation = (startDate, endDate) => {
    return api.post('/hr-metrics/calculate/', {
        start_date: startDate,
        end_date: endDate
    });
};

export const getCertificatesStatistics = () => {
    return api.get('/certificates/statistics/');
};


// --- Report API Calls ---
export const getReports = () => {
    return api.get('/reports/');
};

export const getReportById = (id) => {
    return api.get(`/reports/${id}/`);
};

export const createReport = (reportData) => {
    return api.post('/reports/', reportData);
};

export const updateReport = (id, reportData) => {
    return api.put(`/reports/${id}/`, reportData); // Or patch for partial updates
};

export const deleteReport = (id) => {
    return api.delete(`/reports/${id}/`);
};

export const executeReport = (id) => {
    return api.post(`/reports/${id}/execute/`);
};

export const previewReport = (id) => {
    return api.get(`/reports/${id}/preview/`);
};

export const getReportTemplates = () => {
    return api.get('/reports/templates/');
};


// --- Report Execution API Calls ---
export const getReportExecutions = (reportId = null) => {
    return api.get('/report-executions/', {
        params: {
            report_id: reportId
        }
    });
};

export const downloadReportFile = (executionId) => {
    // Note: Axios can handle binary data, but setting responseType is crucial
    return api.get(`/report-executions/${executionId}/download/`, {
        responseType: 'blob' // Important for file downloads
    });
};

// --- Certificate API Calls (placeholder, similar to reports) ---
export const getCertificates = (filters) => {
    return api.get('/certificates/', { params: filters });
};

export const getCertificateById = (id) => {
    return api.get(`/certificates/${id}/`);
};

export const createCertificate = (certificateData) => {
    return api.post('/certificates/', certificateData);
};

export const updateCertificate = (id, certificateData) => {
    return api.put(`/certificates/${id}/`, certificateData);
};

export const deleteCertificate = (id) => {
    return api.delete(`/certificates/${id}/`);
};

export const getExpiringCertificates = () => {
    return api.get('/certificates/expiring_soon/');
};

export const sendCertificateReminders = () => {
    return api.post('/certificates/send_reminders/');
};