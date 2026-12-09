/*
 * This program is part of the OpenLMIS logistics management information system platform software.
 * Copyright © 2017 VillageReach
 *
 * This program is free software: you can redistribute it and/or modify it under the terms
 * of the GNU Affero General Public License as published by the Free Software Foundation, either
 * version 3 of the License, or (at your option) any later version.
 *  
 * This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
 * without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. 
 * See the GNU Affero General Public License for more details. You should have received a copy of
 * the GNU Affero General Public License along with this program. If not, see
 * http://www.gnu.org/licenses.  For additional information contact info@OpenLMIS.org. 
 */

import React from 'react';
import { wastageFactor } from '../vaccine-forecast-helper-functions';

const productColumn = (formatMessage) => ({
    Header: formatMessage('vaccineForecast.product'),
    accessor: 'productName',
    Cell: ({ row }) => [row.original.productCode, row.original.productName].filter(Boolean).join(' - ')
});

/**
 * Forecasts with their facility, program (unless left out), year, status and last change, each with
 * a View button.
 */
export const forecastListColumns = ({ formatMessage, onView, formatDate, showProgram = true }) => [
    { Header: formatMessage('vaccineForecast.facility'), accessor: 'facilityName' },
    ...(showProgram ? [{ Header: formatMessage('vaccineForecast.program'), accessor: 'programName' }] : []),
    { Header: formatMessage('vaccineForecast.targetYear'), accessor: 'targetYear' },
    {
        Header: formatMessage('vaccineForecast.status'),
        accessor: 'status',
        Cell: ({ value }) => formatMessage(`vaccineForecast.status.${value}`)
    },
    {
        Header: formatMessage('vaccineForecast.modified'),
        accessor: 'modifiedDate',
        Cell: ({ value }) => formatDate(value)
    },
    {
        Header: formatMessage('vaccineForecast.actions'),
        accessor: 'id',
        Cell: ({ value }) => (
            <button type='button' className='primary' onClick={() => onView(value)}>
                {formatMessage('vaccineForecast.view')}
            </button>
        )
    }
];

/**
 * A vaccine line item's inputs and results, with the wastage factor derived from the wastage
 * percentage.
 */
export const vaccineColumns = (formatMessage) => [
    productColumn(formatMessage),
    { Header: formatMessage('vaccineForecast.dosesPerTarget'), accessor: 'dosesPerTarget' },
    { Header: formatMessage('vaccineForecast.coveragePercentage'), accessor: 'coveragePercentage' },
    { Header: formatMessage('vaccineForecast.wastagePercentage'), accessor: 'wastagePercentage' },
    {
        Header: formatMessage('vaccineForecast.wastageFactor'),
        accessor: 'wastagePercentage',
        id: 'wastageFactor',
        Cell: ({ value }) => wastageFactor(value)
    },
    { Header: formatMessage('vaccineForecast.bufferMonths'), accessor: 'bufferMonths' },
    { Header: formatMessage('vaccineForecast.targetPopulation'), accessor: 'targetPopulation' },
    { Header: formatMessage('vaccineForecast.annualDemand'), accessor: 'annualDemand' },
    { Header: formatMessage('vaccineForecast.bufferStock'), accessor: 'bufferStock' },
    { Header: formatMessage('vaccineForecast.forecastedAmount'), accessor: 'forecastedAmount' }
];

export const supplyColumns = (formatMessage) => [
    productColumn(formatMessage),
    { Header: formatMessage('vaccineForecast.forecastedAmount'), accessor: 'forecastedAmount' }
];
