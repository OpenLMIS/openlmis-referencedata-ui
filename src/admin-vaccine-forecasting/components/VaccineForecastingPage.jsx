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

import React, { useMemo } from 'react';
import getService from '../../react-components/utils/angular-utils';
import PopulationSegmentsTab from './PopulationSegmentsTab';
import ForecastingSettingsTab from './ForecastingSettingsTab';
import SupplyRatiosTab from './SupplyRatiosTab';
import useVaccineForecastingPage from '../hooks/useVaccineForecastingPage';

const VaccineForecastingPage = ({ loadingModalService }) => {
    const { formatMessage } = useMemo(() => getService('messageService'), []);
    const programService = useMemo(() => getService('programService'), []);
    const page = useVaccineForecastingPage(programService);
    const tabProps = { loadingModalService, formatMessage, program: page.program };

    return (
        <div className='page-responsive'>
            <h2 className='admin-buq-page-title'>{formatMessage('adminVaccineForecasting.label')}</h2>
            <nav>
                <ul className='admin-buq-navigation' role='tablist'>
                    {page.tabs.map((tab) => (
                        <li
                            key={tab.name}
                            role='tab'
                            tabIndex={0}
                            aria-selected={page.currentTab === tab.name}
                            className={`admin-buq-link ${page.currentTab === tab.name ? 'active' : ''}`}
                            onClick={() => page.selectTab(tab.name)}
                            onKeyDown={(event) => page.onTabKeyDown(event, tab.name)}
                        >
                            {formatMessage(tab.labelKey)}
                        </li>
                    ))}
                </ul>
            </nav>
            {page.currentTab !== 'segments' &&
                <div className='admin-vaccine-forecasting-program'>
                    <label htmlFor='adminVaccineForecastingProgram'>
                        {formatMessage('adminVaccineForecasting.program')}
                    </label>
                    <select
                        id='adminVaccineForecastingProgram'
                        value={page.programId}
                        onChange={(event) => page.selectProgram(event.target.value)}
                    >
                        <option value=''>{formatMessage('adminVaccineForecasting.select')}</option>
                        {page.programs.map((program) => (
                            <option key={program.id} value={program.id}>{program.name}</option>
                        ))}
                    </select>
                </div>}
            {page.currentTab === 'segments' && <PopulationSegmentsTab {...tabProps} />}
            {page.currentTab === 'settings' && <ForecastingSettingsTab {...tabProps} />}
            {page.currentTab === 'supplyRatios' && <SupplyRatiosTab {...tabProps} />}
        </div>
    );
};

export default VaccineForecastingPage;
