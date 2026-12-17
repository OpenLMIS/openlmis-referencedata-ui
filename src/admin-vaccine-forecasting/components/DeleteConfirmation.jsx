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

const DeleteConfirmation = ({ message, error, onConfirm, onCancel, formatMessage }) => (
    <div className='page-container'>
        <div className='page-content element-create-form'>
            <div className='section'>
                {message}
                {error && <p className='invalid-name'>{error}</p>}
            </div>
        </div>
        <div className='bottom-bar'>
            <div>
                <button type='button' className='secondary' onClick={onCancel}>
                    <span>{formatMessage('adminVaccineForecasting.cancel')}</span>
                </button>
            </div>
            <div>
                <button type='button' className='danger' onClick={onConfirm}>
                    {formatMessage('adminVaccineForecasting.delete')}
                </button>
            </div>
        </div>
    </div>
);

export default DeleteConfirmation;
