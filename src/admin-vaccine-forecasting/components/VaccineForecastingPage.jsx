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

import React, { useEffect, useMemo, useState } from 'react';
import getService from '../../react-components/utils/angular-utils';
import PopulationSegmentsTab from './PopulationSegmentsTab';
import ForecastingSettingsTab from './ForecastingSettingsTab';
import SupplyRatiosTab from './SupplyRatiosTab';

const TABS = [
    { name: 'segments', labelKey: 'adminVaccineForecasting.tab.segments' },
    { name: 'settings', labelKey: 'adminVaccineForecasting.tab.settings' },
    { name: 'supplyRatios', labelKey: 'adminVaccineForecasting.tab.supplyRatios' }
];

/**
 * The program selected here scopes the forecasting settings and the product lists of the settings
 * and supply ratio forms. Supply ratios themselves belong to no program.
 */
const VaccineForecastingPage = ({ loadingModalService }) => {
    const { formatMessage } = useMemo(() => getService('messageService'), []);
    const programService = useMemo(() => getService('programService'), []);
    const [currentTab, setCurrentTab] = useState('segments');
    const [programs, setPrograms] = useState([]);
    const [programId, setProgramId] = useState('');

    useEffect(() => {
        programService.getAll().then(setPrograms);
    }, []);

    const program = programs.find((candidate) => candidate.id === programId);

    return (
        <div className='page-responsive'>
            <h2 className='admin-buq-page-title'>
                {formatMessage('adminVaccineForecasting.label')}
            </h2>
            <nav>
                <ul className='admin-buq-navigation'>
                    {TABS.map((tab) => (
                        <li
                            key={tab.name}
                            className={`admin-buq-link ${currentTab === tab.name ? 'active' : ''}`}
                            onClick={() => setCurrentTab(tab.name)}
                        >
                            {formatMessage(tab.labelKey)}
                        </li>
                    ))}
                </ul>
            </nav>
            {currentTab !== 'segments' &&
                <div className='admin-vaccine-forecasting-program'>
                    <label htmlFor='adminVaccineForecastingProgram'>
                        {formatMessage('adminVaccineForecasting.program')}
                    </label>
                    <select
                        id='adminVaccineForecastingProgram'
                        value={programId}
                        onChange={(event) => setProgramId(event.target.value)}
                    >
                        <option value=''>{formatMessage('adminVaccineForecasting.select')}</option>
                        {programs.map((candidate) => (
                            <option key={candidate.id} value={candidate.id}>{candidate.name}</option>
                        ))}
                    </select>
                </div>}
            {currentTab === 'segments' &&
                <PopulationSegmentsTab
                    loadingModalService={loadingModalService}
                    formatMessage={formatMessage}
                />}
            {currentTab === 'settings' &&
                <ForecastingSettingsTab
                    loadingModalService={loadingModalService}
                    formatMessage={formatMessage}
                    program={program}
                />}
            {currentTab === 'supplyRatios' &&
                <SupplyRatiosTab
                    loadingModalService={loadingModalService}
                    formatMessage={formatMessage}
                    program={program}
                />}
        </div>
    );
};

export default VaccineForecastingPage;
