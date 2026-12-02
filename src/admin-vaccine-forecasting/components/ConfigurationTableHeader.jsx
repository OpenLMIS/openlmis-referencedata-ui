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
 * The add button above a configuration table. When adding isn't possible yet, the button is
 * disabled and the hint says why.
 */
const ConfigurationTableHeader = ({ addLabel, onAdd, addHint }) => (
    <div className='admin-buq-table-header'>
        {addHint && <span className='admin-vaccine-forecasting-add-hint'>{addHint}</span>}
        <button
            type='button'
            className={`add admin-buq-table-add-button ${addHint ? 'disabled-button' : ''}`}
            disabled={!!addHint}
            onClick={onAdd}
        >
            {addLabel}
        </button>
    </div>
);

export default ConfigurationTableHeader;
