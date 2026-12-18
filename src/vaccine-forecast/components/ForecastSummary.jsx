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
 * The forecast's title, status and catchment population, the latest rejection while the forecast is
 * rejected, and the products of the program that the last prepare left out for lack of a setting.
 */
const ForecastSummary = ({
    forecast, facilityName, programName, productsWithoutSetting, rejection, formatDate, formatMessage
}) => (
    <>
        <h2>{formatMessage('vaccineForecast.detail.title', {
            facility: facilityName, program: programName, year: String(forecast.targetYear)
        })}</h2>
        <dl className='vaccine-forecast-summary'>
            <dt>{formatMessage('vaccineForecast.status')}</dt>
            <dd>{formatMessage(`vaccineForecast.status.${forecast.status}`)}</dd>
            <dt>{formatMessage('vaccineForecast.catchmentPopulation')}</dt>
            <dd>{forecast.catchmentPopulation}</dd>
        </dl>
        {rejection &&
            <div className='vaccine-forecast-notice vaccine-forecast-rejected'>
                <p>{formatMessage('vaccineForecast.rejected', { date: formatDate(rejection.occurredDate) })}</p>
                <div>{formatMessage('vaccineForecast.reject.reasons')}: {rejection.reasons.join(', ')}</div>
                {rejection.generalComments &&
                    <div>{formatMessage('vaccineForecast.reject.comments')}: {rejection.generalComments}</div>}
            </div>}
        {productsWithoutSetting.length > 0 &&
            <div className='vaccine-forecast-notice'>
                <p>{formatMessage('vaccineForecast.productsWithoutSetting')}</p>
                <ul>
                    {productsWithoutSetting.map((item) => (
                        <li key={item.id}>{`${item.productCode} - ${item.fullProductName}`}</li>
                    ))}
                </ul>
            </div>}
    </>
);

export default ForecastSummary;
