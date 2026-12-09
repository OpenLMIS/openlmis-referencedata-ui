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

import { useEffect, useState } from 'react';

const TABS = [
    { name: 'segments', labelKey: 'adminVaccineForecasting.tab.segments' },
    { name: 'settings', labelKey: 'adminVaccineForecasting.tab.settings' },
    { name: 'supplyRatios', labelKey: 'adminVaccineForecasting.tab.supplyRatios' }
];

/**
 * The page's tab and program selection. The program scopes the forecasting settings and the
 * product lists of the settings and supply ratio forms.
 */
const useVaccineForecastingPage = (programService) => {
    const [currentTab, setCurrentTab] = useState('segments');
    const [programs, setPrograms] = useState([]);
    const [programId, setProgramId] = useState('');

    useEffect(() => {
        programService.getAll().then(setPrograms);
    }, []);

    const onTabKeyDown = (event, name) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setCurrentTab(name);
        }
    };

    return {
        tabs: TABS,
        currentTab,
        selectTab: setCurrentTab,
        onTabKeyDown,
        programs,
        programId,
        selectProgram: setProgramId,
        program: programs.find((candidate) => candidate.id === programId)
    };
};

export default useVaccineForecastingPage;
