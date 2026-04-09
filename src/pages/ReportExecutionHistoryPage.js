import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getReportExecutions, downloadReportFile, getReportById } from '../api';
import moment from 'moment';

const ReportExecutionHistoryPage = () => {
    const { reportId } = useParams(); // Optional: to filter by specific report
    const [executions, setExecutions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reportName, setReportName] = useState('All Reports');

    useEffect(() => {
        const fetchExecutionData = async () => {
            setLoading(true);
            setError(null);
            try {
                if (reportId) {
                    const reportResponse = await getReportById(reportId);
                    setReportName(reportResponse.data.name);
                }
                const executionsResponse = await getReportExecutions(reportId);
                setExecutions(executionsResponse.data);
            } catch (err) {
                console.error("Error fetching report executions:", err);
                setError("Failed to load report executions. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchExecutionData();
    }, [reportId]);

    const handleDownload = async (execution) => {
        if (!execution.file_url) {
            alert('No file available for download for this execution.');
            return;
        }

        try {
            const response = await downloadReportFile(execution.id);
            // Get filename from response headers or default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `report_execution_${execution.id}`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
                if (filenameMatch && filenameMatch[1]) {
                    filename = filenameMatch[1];
                }
            } else if (execution.report_name && execution.file_url) {
                 // Try to infer extension from file_url
                const urlParts = execution.file_url.split('.');
                const ext = urlParts.length > 1 ? urlParts[urlParts.length - 1] : 'file';
                filename = `${execution.report_name}_${moment(execution.completed_at || execution.started_at).format('YYYYMMDD_HHmmss')}.${ext}`;
            }

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Error downloading file:", err);
            alert(`Failed to download file: ${err.response?.data?.error || err.message}`);
        }
    };

    if (loading) return <div className="text-center p-8">Loading Report Execution History...</div>;
    if (error) return <div className="text-center p-8 text-red-600">{error}</div>;

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'text-green-600';
            case 'failed': return 'text-red-600';
            case 'running': return 'text-blue-600';
            case 'pending': return 'text-yellow-600';
            default: return 'text-gray-600';
        }
    };

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Report Execution History {reportId ? `for "${reportName}"` : ''}</h1>

            {executions.length === 0 ? (
                <p className="text-center text-gray-600">No executions found {reportId ? `for "${reportName}"` : 'for any report'}.</p>
            ) : (
                <div className="overflow-x-auto bg-white rounded-lg shadow-md">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Executed By</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started At</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed At</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Records</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {executions.map((execution) => (
                                <tr key={execution.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{execution.report_name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`${getStatusColor(execution.status)} font-semibold`}>
                                            {execution.status.charAt(0).toUpperCase() + execution.status.slice(1)}
                                        </span>
                                        {execution.error_message && (
                                            <p className="text-red-500 text-xs mt-1 max-w-xs truncate" title={execution.error_message}>
                                                Error: {execution.error_message}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{execution.executed_by_name || 'System'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{moment(execution.started_at).format('YYYY-MM-DD HH:mm:ss')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {execution.completed_at ? moment(execution.completed_at).format('YYYY-MM-DD HH:mm:ss') : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {execution.execution_time ? `${execution.execution_time.toFixed(2)}s` : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{execution.record_count || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        {execution.file_url && execution.status === 'completed' ? (
                                            <button
                                                onClick={() => handleDownload(execution)}
                                                className="text-blue-600 hover:text-blue-900"
                                                title="Download Report File"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L10 11.586l2.293-2.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414zM9 4a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        ) : (
                                            <span className="text-gray-400 opacity-50 cursor-not-allowed" title="File not available">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L10 11.586l2.293-2.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414zM9 4a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clipRule="evenodd" />
                                                </svg>
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ReportExecutionHistoryPage;