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

import React, { useCallback } from 'react';
import ForecastTable from './ForecastTable';
import useAngularServices from './useAngularServices';
import { useApprovalList, useForecastReferenceData } from '../hooks/useForecastLists';

const ForecastApprovalPage = ({ loadingModalService, stateParams }) => {
    const services = useAngularServices();
    const { formatMessage, $state, $filter } = services;
    const referenceData = useForecastReferenceData(services);
    const view = useCallback(
        (id) => $state.go('openlmis.vaccineForecasting.forecast', { id, from: 'approval' }),
        []
    );
    const approval = useApprovalList({
        ...services, loadingModalService, referenceData, initialProgramId: stateParams.programId
    });

    return (
        <div className='page-responsive'>
            <h2>{formatMessage('vaccineForecast.approval.label')}</h2>
            <div className='vaccine-forecast-filters'>
                <div className='vaccine-forecast-filter'>
                    <label htmlFor='vaccineForecastApprovalProgram' className='is-required'>
                        {formatMessage('vaccineForecast.programId')}
                    </label>
                    <select
                        id='vaccineForecastApprovalProgram'
                        value={approval.programId}
                        onChange={(event) => approval.setProgramId(event.target.value)}
                    >
                        <option value=''>{formatMessage('vaccineForecast.select')}</option>
                        {approval.programs.map((program) => (
                            <option key={program.id} value={program.id}>{program.name}</option>
                        ))}
                    </select>
                </div>
            </div>
            {approval.loaded && !approval.programId && <p>{formatMessage('vaccineForecast.approval.selectProgram')}</p>}
            {approval.programId && <ForecastTable
                forecasts={approval.forecasts}
                showProgram={false}
                onView={view}
                formatDate={(date) => $filter('openlmisDatetime')(date)}
                formatMessage={formatMessage}
            />}
        </div>
    );
};

export default ForecastApprovalPage;
