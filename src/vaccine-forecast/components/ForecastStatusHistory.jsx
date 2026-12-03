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

/**
 * Every status change, oldest first, with a rejection's reasons and comment under its change.
 */
const ForecastStatusHistory = ({ history, formatDate, formatMessage }) => (
    <div className='vaccine-forecast-history'>
        <h3>{formatMessage('vaccineForecast.history')}</h3>
        <ol>
            {history.map((change, index) => (
                <li key={`${change.status}-${index}`}>
                    <strong>{formatMessage(`vaccineForecast.status.${change.status}`)}</strong>
                    {' '}
                    <span>{formatDate(change.occurredDate)}</span>
                    {change.rejection &&
                        <div className='vaccine-forecast-rejection'>
                            <div>
                                {formatMessage('vaccineForecast.reject.reasons')}: {change.rejection.reasons.join(', ')}
                            </div>
                            {change.rejection.generalComments &&
                                <div>
                                    {formatMessage('vaccineForecast.reject.comments')}:
                                    {' '}{change.rejection.generalComments}
                                </div>}
                        </div>}
                </li>
            ))}
        </ol>
    </div>
);

export default ForecastStatusHistory;
