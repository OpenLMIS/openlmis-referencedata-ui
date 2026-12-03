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

import { useEffect, useMemo, useRef, useState } from 'react';
import {
    FORECAST_RIGHTS,
    indexById,
    permittedFacilities,
    permittedPrograms
} from '../vaccine-forecast-helper-functions';

const ALL_RIGHTS = Object.values(FORECAST_RIGHTS);

const EMPTY_FILTERS = {
    facilityId: '',
    programId: '',
    targetYear: '',
    status: []
};

const byYearThenFacility = (left, right) => (right.targetYear - left.targetYear)
    || left.facilityName.localeCompare(right.facilityName);

/**
 * The user's permissions with the facilities and programs to name and choose from. `loaded` turns
 * true once all three are back.
 */
export const useForecastReferenceData = ({ $q, facilityService, programService, loadPermissions }) => {
    const [data, setData] = useState({ loaded: false, permissions: [], facilities: [], programs: [] });

    useEffect(() => {
        $q.all([loadPermissions(), facilityService.getAllMinimal(), programService.getAll()])
            .then(([permissions, facilities, programs]) => setData({
                loaded: true,
                permissions,
                facilities,
                programs
            }));
    }, []);

    return data;
};

const useNamed = (referenceData) => {
    const facilitiesById = useMemo(() => indexById(referenceData.facilities), [referenceData.facilities]);
    const programsById = useMemo(() => indexById(referenceData.programs), [referenceData.programs]);

    return (forecasts) => forecasts.map((forecast) => ({
        ...forecast,
        facilityName: facilitiesById[forecast.facilityId]?.name || forecast.facilityId,
        programName: programsById[forecast.programId]?.name || forecast.programId
    }));
};

/**
 * The forecast search: filters limited to the facilities and programs of the user's forecast
 * rights, and the result, newest year first. The first search runs once the reference data is in.
 */
export const useForecastList = ({ forecastService, loadingModalService, referenceData }) => {
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [forecasts, setForecasts] = useState([]);
    const named = useNamed(referenceData);

    const facilities = useMemo(
        () => permittedFacilities(referenceData.permissions, ALL_RIGHTS, referenceData.facilities),
        [referenceData]
    );
    const programs = useMemo(
        () => permittedPrograms(referenceData.permissions, ALL_RIGHTS, referenceData.programs),
        [referenceData]
    );

    const search = () => {
        loadingModalService.open();
        return forecastService.search(filters)
            .then((found) => setForecasts(named(found).sort(byYearThenFacility)))
            .finally(() => loadingModalService.close());
    };

    useEffect(() => {
        if (referenceData.loaded) {
            search();
        }
    }, [referenceData.loaded]);

    const setFilter = (name, value) => setFilters({ ...filters, [name]: value });

    return { filters, setFilter, search, forecasts, facilities, programs };
};

/**
 * The forecasts waiting for the user's approval in one program, starting on the program given (the
 * one of a forecast just approved or rejected), or on the only program the user approves in. An answer
 * for a program that is no longer chosen is dropped.
 */
export const useApprovalList = ({ forecastService, loadingModalService, referenceData, initialProgramId }) => {
    const [programId, setProgramId] = useState(initialProgramId || '');
    const [forecasts, setForecasts] = useState([]);
    const requested = useRef('');
    const named = useNamed(referenceData);

    const programs = useMemo(
        () => permittedPrograms(referenceData.permissions, [FORECAST_RIGHTS.approve], referenceData.programs),
        [referenceData]
    );

    useEffect(() => {
        if (!programId && programs.length === 1) {
            setProgramId(programs[0].id);
        }
    }, [programs]);

    useEffect(() => {
        requested.current = programId;
        if (!programId) {
            setForecasts([]);
            return;
        }
        loadingModalService.open();
        forecastService.getForApproval(programId)
            .then((found) => {
                if (requested.current === programId) {
                    setForecasts(named(found).sort(byYearThenFacility));
                }
            })
            .finally(() => loadingModalService.close());
    }, [programId]);

    return { programs, programId, setProgramId, forecasts };
};
