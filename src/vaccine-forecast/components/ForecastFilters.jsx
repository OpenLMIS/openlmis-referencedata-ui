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
import { SEARCH_STATUSES } from '../vaccine-forecast-helper-functions';

/**
 * The forecast search filters, the search button and, when the user may prepare, the prepare button.
 * The status filter is one status or all, kept as a list; the year keeps only its digits.
 */
const ForecastFilters = ({ list, canPrepare, onPrepare, formatMessage }) => {
    const selectFilter = (name, options, labelOf) => (
        <div className='vaccine-forecast-filter'>
            <label htmlFor={`vaccineForecastFilter-${name}`}>{formatMessage(`vaccineForecast.${name}`)}</label>
            <select
                id={`vaccineForecastFilter-${name}`}
                value={name === 'status' ? (list.filters.status[0] || '') : list.filters[name]}
                onChange={(event) => list.setFilter(name, name === 'status'
                    ? [event.target.value].filter(Boolean)
                    : event.target.value)}
            >
                <option value=''>{formatMessage('vaccineForecast.all')}</option>
                {options.map((option) => <option key={option.id} value={option.id}>{labelOf(option)}</option>)}
            </select>
        </div>
    );

    return (
        <div className='vaccine-forecast-filters'>
            {selectFilter('facilityId', list.facilities, (facility) => facility.name)}
            {selectFilter('programId', list.programs, (program) => program.name)}
            <div className='vaccine-forecast-filter'>
                <label htmlFor='vaccineForecastFilter-targetYear'>{formatMessage('vaccineForecast.targetYear')}</label>
                <input
                    id='vaccineForecastFilter-targetYear'
                    className='text-field'
                    value={list.filters.targetYear}
                    inputMode='numeric'
                    onChange={(event) => list.setFilter('targetYear', event.target.value.replace(/\D/g, ''))}
                />
            </div>
            {selectFilter('status', SEARCH_STATUSES.map((status) => ({ id: status })),
                (status) => formatMessage(`vaccineForecast.status.${status.id}`))}
            <button type='button' className='primary' onClick={list.search}>
                {formatMessage('vaccineForecast.search')}
            </button>
            {canPrepare &&
                <button type='button' className='add vaccine-forecast-prepare' onClick={onPrepare}>
                    {formatMessage('vaccineForecast.prepare')}
                </button>}
        </div>
    );
};

export default ForecastFilters;
