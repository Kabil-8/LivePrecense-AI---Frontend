import React from 'react';
import ReactDOM from 'react-dom';

const ReportPreviewModal = ({ isOpen, onClose, previewData, reportName }) => {
    if (!isOpen) return null;

    // A portal is used to render the modal outside the component's DOM hierarchy
    return ReactDOM.createPortal(
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-xl font-semibold">Report Preview: {reportName}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl font-bold">
                        &times;
                    </button>
                </div>
                {previewData && previewData.data && previewData.data.length > 0 ? (
                    <>
                        <p className="text-sm text-gray-600 mb-4">
                            Showing first {previewData.data.length} records.
                            Total estimated records: {previewData.total_records || 'N/A'}.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 border border-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {previewData.columns && previewData.columns.map((col, index) => (
                                            <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {previewData.data.map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                            {previewData.columns && previewData.columns.map((col, colIndex) => (
                                                <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {row[col] !== undefined && row[col] !== null ? String(row[col]) : 'N/A'}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <p className="text-gray-600">No preview data available or report might be empty.</p>
                )}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>,
        document.body // Attach to body element
    );
};

export default ReportPreviewModal;