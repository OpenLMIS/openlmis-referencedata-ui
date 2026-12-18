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

import { useMemo, useState } from 'react';
import {
    FORECAST_RIGHTS,
    fieldErrorFromResponse,
    permittedFacilities,
    permittedPrograms,
    toPrepareRequest,
    validatePrepare
} from '../vaccine-forecast-helper-functions';

const PREPARE = [FORECAST_RIGHTS.prepare];

const UNKNOWN_ERROR = 'vaccineForecast.error.unknown';

const asText = (value) => (value === undefined || value === null ? '' : String(value));

const initialValues = (forecast) => (forecast
    ? {
        facilityId: forecast.facilityId,
        programId: forecast.programId,
        targetYear: asText(forecast.targetYear),
        catchmentPopulation: asText(forecast.catchmentPopulation)
    }
    : {
        facilityId: '',
        programId: '',
        targetYear: String(new Date().getFullYear() + 1),
        catchmentPopulation: ''
    });

/**
 * The prepare modal: the facilities and programs of the prepare right, the values, client and API
 * errors, and the request. Values are null while the modal is closed; opened with a forecast, the
 * form starts on its values. A prepared forecast opens on its detail page, reloaded when it is the
 * one already shown, together with its products that have no setting, which only prepare returns.
 */
const usePrepareForecast = ({ forecastService, loadingModalService, referenceData, $state, formatMessage }) => {
    const [values, setValues] = useState(null);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);

    const facilities = useMemo(
        () => permittedFacilities(referenceData.permissions, PREPARE, referenceData.facilities),
        [referenceData]
    );
    const facilityId = values?.facilityId;
    const programs = useMemo(
        () => (facilityId
            ? permittedPrograms(referenceData.permissions, PREPARE, referenceData.programs, facilityId)
            : []),
        [referenceData, facilityId]
    );

    const open = (forecast) => {
        setValues(initialValues(forecast));
        setErrors({});
        setFormError(null);
    };

    const close = () => setValues(null);

    const change = (name, value) => {
        const changed = { ...values, [name]: value };
        if (name === 'facilityId' && changed.programId
            && !permittedPrograms(referenceData.permissions, PREPARE, referenceData.programs, value)
                .some((program) => program.id === changed.programId)) {
            changed.programId = '';
        }
        setValues(changed);
        setErrors({ ...errors, [name]: undefined });
        setFormError(null);
    };

    const submit = () => {
        const found = validatePrepare(values);
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }

        setErrors({});
        setFormError(null);
        loadingModalService.open();
        forecastService.prepare(toPrepareRequest(values))
            .then((forecast) => {
                close();
                $state.go('openlmis.vaccineForecasting.forecast', {
                    id: forecast.id,
                    productsWithoutSetting: forecast.productsWithoutSetting
                }, {
                    reload: 'openlmis.vaccineForecasting.forecast'
                });
            }, (response) => {
                const { field, message } = fieldErrorFromResponse(response);
                const text = message || formatMessage(UNKNOWN_ERROR);
                if (field) {
                    setErrors({ [field]: { message: text } });
                } else {
                    setFormError(text);
                }
            })
            .finally(() => loadingModalService.close());
    };

    return { values, errors, formError, facilities, programs, open, close, change, submit };
};

export default usePrepareForecast;
