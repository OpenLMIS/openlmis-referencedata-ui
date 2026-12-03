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

const errorText = (error, formatMessage) => (error.message || formatMessage(error.key, error.params));

/**
 * The reject form: at least one reason, and an optional comment.
 */
const RejectForecastModal = ({ rejection, reasons, formatMessage }) => (
    <div className='page-container'>
        <div className='page-header-responsive'>
            <h2>{formatMessage('vaccineForecast.reject.title')}</h2>
        </div>
        <div className='page-content element-create-form'>
            {rejection.formError && <p className='invalid-name'>{rejection.formError}</p>}
            <div className='vaccine-forecast-field'>
                <span className='is-required'>{formatMessage('vaccineForecast.reject.reasons')}</span>
                {reasons.map((reason) => (
                    <label key={reason.id} className='vaccine-forecast-reason'>
                        <input
                            type='checkbox'
                            checked={rejection.values.rejectionReasonIds.includes(reason.id)}
                            onChange={() => rejection.toggleReason(reason.id)}
                        />
                        {reason.name}
                    </label>
                ))}
                {rejection.errors.rejectionReasonIds &&
                    <p className='invalid-name'>{errorText(rejection.errors.rejectionReasonIds, formatMessage)}</p>}
            </div>
            <div className='vaccine-forecast-field'>
                <label htmlFor='vaccineForecastRejectComments'>{formatMessage('vaccineForecast.reject.comments')}</label>
                <textarea
                    id='vaccineForecastRejectComments'
                    className='text-field description-field'
                    value={rejection.values.generalComments}
                    onChange={(event) => rejection.setComments(event.target.value)}
                />
            </div>
        </div>
        <div className='bottom-bar'>
            <div>
                <button type='button' className='secondary' onClick={rejection.close}>
                    {formatMessage('vaccineForecast.cancel')}
                </button>
            </div>
            <div>
                <button type='button' className='danger' onClick={rejection.submit}>
                    {formatMessage('vaccineForecast.reject')}
                </button>
            </div>
        </div>
    </div>
);

export default RejectForecastModal;
