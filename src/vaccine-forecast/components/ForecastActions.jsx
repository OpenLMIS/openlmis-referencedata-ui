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

const TRANSITIONS = ['submit', 'authorize', 'approve'];

/**
 * Back to the list the forecast was opened from, then a button for each action offered: delete,
 * prepare again and reject open their dialogs; submit, authorize and approve run at once.
 */
const ForecastActions = ({ actions, onBack, onDelete, onPrepare, onReject, onTransition, formatMessage }) => (
    <div className='vaccine-forecast-actions'>
        <button type='button' className='vaccine-forecast-back' onClick={onBack}>
            {formatMessage('vaccineForecast.back')}
        </button>
        {actions.includes('delete') &&
            <button type='button' className='danger' onClick={onDelete}>
                {formatMessage('vaccineForecast.delete')}
            </button>}
        {actions.includes('prepare') &&
            <button type='button' onClick={onPrepare}>
                {formatMessage('vaccineForecast.prepareAgain')}
            </button>}
        {actions.includes('reject') &&
            <button type='button' className='danger' onClick={onReject}>
                {formatMessage('vaccineForecast.reject')}
            </button>}
        {TRANSITIONS.filter((action) => actions.includes(action)).map((action) => (
            <button key={action} type='button' className='primary' onClick={() => onTransition(action)}>
                {formatMessage(`vaccineForecast.${action}`)}
            </button>
        ))}
    </div>
);

export default ForecastActions;
