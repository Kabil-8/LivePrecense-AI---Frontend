import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createReport, getReportById, updateReport, getReportTemplates } from '../api';
import moment from 'moment';

// Define Report Type Choices (should ideally come from backend or a shared constant)
const REPORT_TYPE_CHOICES = [
    { value: 'headcount', label: 'Headcount Report' },
    { value: 'attrition', label: 'Attrition Report' },
    { value: 'leave_utilization', label: 'Leave Utilization Report' },
    { value: 'certificate_expiry', label: 'Certificate Expiry Report' },
    { value: 'custom', label: 'Custom Report' },
];

// Define Frequency Choices
const FREQUENCY_CHOICES = [
    { value: 'once', label: 'One Time' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
];

// Define Format Choices
const FORMAT_CHOICES = [
    { value: 'pdf', label: 'PDF' },
    { value: 'excel', label: 'Excel' },
    { value: 'csv', label: 'CSV' },
];

const CreateEditReportPage = () => {
    const { id } = useParams(); // Get ID from URL for editing
    const navigate = useNavigate();
    const isEditing = !!id;

    const [report, setReport] = useState({
        name: '',
        description: '',
        report_type: 'headcount', // Default
        is_scheduled: false,
        frequency: 'once',
        next_run: '',
        email_recipients: [],
        filters: {}, // JSON field
        columns: [], // JSON field
        format: 'excel', // Default
        is_active: true,
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [templates, setTemplates] = useState([]);
    const [jsonErrors, setJsonErrors] = useState({ filters: '', columns: '' });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch templates
                const templatesResponse = await getReportTemplates();
                setTemplates(templatesResponse.data);

                // If editing, fetch existing report data
                if (isEditing) {
                    const reportResponse = await getReportById(id);
                    const fetchedReport = reportResponse.data;

                    // Format dates and JSON fields for form
                    setReport({
                        ...fetchedReport,
                        next_run: fetchedReport.next_run ? moment(fetchedReport.next_run).format('YYYY-MM-DDTHH:mm') : '',
                        filters: fetchedReport.filters || {},
                        columns: fetchedReport.columns || [],
                        email_recipients: fetchedReport.email_recipients || [],
                    });
                }
            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Failed to load data for report form.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, isEditing]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setReport(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleJsonChange = (e) => {
        const { name, value } = e.target;
        try {
            const parsedValue = JSON.parse(value);
            setReport(prev => ({
                ...prev,
                [name]: parsedValue,
            }));
            setJsonErrors(prev => ({ ...prev, [name]: '' }));
        } catch (err) {
            setJsonErrors(prev => ({ ...prev, [name]: 'Invalid JSON format' }));
            // Still update the field with raw string to allow user to fix
            setReport(prev => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleEmailRecipientsChange = (e) => {
        const value = e.target.value;
        setReport(prev => ({
            ...prev,
            email_recipients: value.split(',').map(email => email.trim()).filter(email => email !== ''),
        }));
    };

    const handleTemplateSelect = (e) => {
        const selectedTemplateName = e.target.value;
        const selectedTemplate = templates.find(t => t.name === selectedTemplateName);
        if (selectedTemplate) {
            setReport(prev => ({
                ...prev,
                report_type: selectedTemplate.report_type,
                description: selectedTemplate.description,
                columns: selectedTemplate.columns || [],
                filters: selectedTemplate.filters || {},
                // Optionally copy scheduling/format if templates included them
            }));
            setJsonErrors({ filters: '', columns: '' }); // Clear JSON errors on template apply
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);

        // Basic validation for JSON fields before sending
        if (jsonErrors.filters || jsonErrors.columns) {
            alert("Please fix JSON format errors before saving.");
            setSaving(false);
            return;
        }

        try {
            const dataToSend = {
                ...report,
                // Ensure next_run is null or a valid datetime string if not scheduled
                next_run: report.is_scheduled && report.next_run ? report.next_run : null,
            };

            if (isEditing) {
                await updateReport(id, dataToSend);
                alert('Report updated successfully!');
            } else {
                await createReport(dataToSend);
                alert('Report created successfully!');
            }
            navigate('/reports'); // Go back to reports list
        } catch (err) {
            console.error("Error saving report:", err.response?.data || err);
            setError(`Failed to save report: ${JSON.stringify(err.response?.data) || err.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center p-8">Loading Report Form...</div>;
    if (error && !saving) return <div className="text-center p-8 text-red-600">{error}</div>; // Only show error if not saving

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">{isEditing ? `Edit Report: ${report.name}` : 'Create New Report'}</h1>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md">
                {/* Basic Information */}
                <h2 className="text-2xl font-semibold mb-6 border-b pb-2">Basic Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Report Name</label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            value={report.name}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        />
                    </div>
                    <div>
                        <label htmlFor="report_type" className="block text-sm font-medium text-gray-700">Report Type</label>
                        <select
                            name="report_type"
                            id="report_type"
                            value={report.report_type}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        >
                            {REPORT_TYPE_CHOICES.map(choice => (
                                <option key={choice.value} value={choice.value}>{choice.label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            name="description"
                            id="description"
                            value={report.description}
                            onChange={handleChange}
                            rows="3"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        ></textarea>
                    </div>
                    <div>
                        <label htmlFor="format" className="block text-sm font-medium text-gray-700">Output Format</label>
                        <select
                            name="format"
                            id="format"
                            value={report.format}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        >
                            {FORMAT_CHOICES.map(choice => (
                                <option key={choice.value} value={choice.value}>{choice.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Report Templates (only for new reports) */}
                {!isEditing && templates.length > 0 && (
                    <div className="mb-6">
                        <label htmlFor="template_select" className="block text-sm font-medium text-gray-700">Load from Template</label>
                        <select
                            id="template_select"
                            onChange={handleTemplateSelect}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            defaultValue=""
                        >
                            <option value="">-- Select a template --</option>
                            {templates.map(template => (
                                <option key={template.name} value={template.name}>{template.name} ({template.report_type})</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Selecting a template will pre-fill some fields like description, type, filters, and columns.</p>
                    </div>
                )}

                {/* Scheduling */}
                <h2 className="text-2xl font-semibold mb-6 border-b pb-2 mt-8">Scheduling</h2>
                <div className="mb-6">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            name="is_scheduled"
                            checked={report.is_scheduled}
                            onChange={handleChange}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Schedule this report</span>
                    </label>
                </div>

                {report.is_scheduled && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label htmlFor="frequency" className="block text-sm font-medium text-gray-700">Frequency</label>
                            <select
                                name="frequency"
                                id="frequency"
                                value={report.frequency}
                                onChange={handleChange}
                                required={report.is_scheduled}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            >
                                {FREQUENCY_CHOICES.map(choice => (
                                    <option key={choice.value} value={choice.value}>{choice.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="next_run" className="block text-sm font-medium text-gray-700">Next Run Date & Time</label>
                            <input
                                type="datetime-local"
                                name="next_run"
                                id="next_run"
                                value={report.next_run}
                                onChange={handleChange}
                                required={report.is_scheduled && report.frequency !== 'once'}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="email_recipients" className="block text-sm font-medium text-gray-700">Email Recipients (comma-separated)</label>
                            <input
                                type="text"
                                name="email_recipients"
                                id="email_recipients"
                                value={report.email_recipients.join(', ')}
                                onChange={handleEmailRecipientsChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                placeholder="e.g., user1@example.com, user2@example.com"
                            />
                            <p className="text-xs text-gray-500 mt-1">Emails to send the generated report to.</p>
                        </div>
                    </div>
                )}

                {/* Configuration: Filters & Columns (JSON Fields) */}
                <h2 className="text-2xl font-semibold mb-6 border-b pb-2 mt-8">Configuration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label htmlFor="filters" className="block text-sm font-medium text-gray-700">Filters (JSON)</label>
                        <textarea
                            name="filters"
                            id="filters"
                            value={typeof report.filters === 'object' ? JSON.stringify(report.filters, null, 2) : report.filters}
                            onChange={handleJsonChange}
                            rows="8"
                            className={`mt-1 block w-full border rounded-md shadow-sm p-2 font-mono text-sm ${jsonErrors.filters ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder='e.g., {"department_id": 1, "status": "active"}'
                        ></textarea>
                        {jsonErrors.filters && <p className="text-red-500 text-sm mt-1">{jsonErrors.filters}</p>}
                        <p className="text-xs text-gray-500 mt-1">Define report filters in JSON format.</p>
                    </div>
                    <div>
                        <label htmlFor="columns" className="block text-sm font-medium text-gray-700">Columns (JSON Array)</label>
                        <textarea
                            name="columns"
                            id="columns"
                            value={typeof report.columns === 'object' ? JSON.stringify(report.columns, null, 2) : report.columns}
                            onChange={handleJsonChange}
                            rows="8"
                            className={`mt-1 block w-full border rounded-md shadow-sm p-2 font-mono text-sm ${jsonErrors.columns ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder='e.g., ["first_name", "last_name", "department"]'
                        ></textarea>
                        {jsonErrors.columns && <p className="text-red-500 text-sm mt-1">{jsonErrors.columns}</p>}
                        <p className="text-xs text-gray-500 mt-1">Define columns to include in the report as a JSON array of strings.</p>
                    </div>
                </div>

                {/* Status */}
                <h2 className="text-2xl font-semibold mb-6 border-b pb-2 mt-8">Status</h2>
                <div className="mb-6">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={report.is_active}
                            onChange={handleChange}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded mr-2"
                        />
                        <span className="text-sm font-medium text-gray-700">Is Active</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">Deactivate to temporarily disable report generation.</p>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4 mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/reports')}
                        className="bg-gray-300 text-gray-800 px-5 py-2 rounded-md hover:bg-gray-400 transition duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving || !!jsonErrors.filters || !!jsonErrors.columns}
                        className="bg-green-600 text-white px-5 py-2 rounded-md hover:bg-green-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : (isEditing ? 'Update Report' : 'Create Report')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateEditReportPage;