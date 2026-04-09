// src/components/MetricCard.js
import React from 'react';

const MetricCard = ({ title, value, unit, trendValue, trendDirection }) => {
    const isPositive = trendDirection === 'up';
    const trendColor = trendDirection ? (isPositive ? 'text-green-500' : 'text-red-500') : 'text-gray-500';
    const trendSymbol = trendDirection ? (isPositive ? '▲' : '▼') : '';

    return (
        <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-start justify-between">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
            <div className="text-4xl font-bold text-blue-600">
                {value} {unit}
            </div>
            {trendValue !== undefined && trendValue !== null && (
                <div className={`text-sm ${trendColor} mt-2`}>
                    {trendSymbol} {Math.abs(trendValue)}{trendDirection === 'percentage' ? '%' : ''} (vs. prev period)
                </div>
            )}
        </div>
    );
};

export default MetricCard;