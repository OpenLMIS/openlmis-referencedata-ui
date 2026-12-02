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
import { useConfigurationDeletion, useConfigurationEditor } from './useConfigurationEditor';
import {
    toPopulationSegmentPayload,
    validatePopulationSegment
} from '../admin-vaccine-forecasting-helper-functions';

const FIELDS = [
    { name: 'code', labelKey: 'adminVaccineForecasting.segment.code', type: 'text', required: true, maxLength: 50 },
    { name: 'name', labelKey: 'adminVaccineForecasting.segment.name', type: 'text', required: true, maxLength: 255 },
    { name: 'populationPercentage', labelKey: 'adminVaccineForecasting.segment.populationPercentage',
        type: 'number', required: true },
    { name: 'description', labelKey: 'adminVaccineForecasting.segment.description', type: 'textarea' }
];

const FIELD_NAMES = FIELDS.map((field) => field.name);

/**
 * The population segments, with the state of their add, edit and delete forms.
 */
const usePopulationSegments = ({ service, loadingModalService, formatMessage }) => {
    const [segments, setSegments] = useState([]);

    const load = () => {
        loadingModalService.open();
        return service.getPopulationSegments()
            .then(setSegments)
            .finally(() => loadingModalService.close());
    };

    useEffect(() => {
        load();
    }, []);

    const editor = useConfigurationEditor({
        validate: validatePopulationSegment,
        toPayload: toPopulationSegmentPayload,
        create: service.createPopulationSegment,
        update: service.updatePopulationSegment,
        fieldNames: FIELD_NAMES,
        onSaved: load,
        loadingModalService,
        formatMessage,
        savedMessageKey: 'adminVaccineForecasting.segment.saved'
    });

    const deletion = useConfigurationDeletion({
        remove: service.removePopulationSegment,
        onDeleted: load,
        loadingModalService,
        formatMessage,
        deletedMessageKey: 'adminVaccineForecasting.segment.deleted'
    });

    return { segments, fields: FIELDS, editor, deletion };
};

export default usePopulationSegments;
