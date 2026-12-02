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

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useConfigurationDeletion, useConfigurationEditor } from './useConfigurationEditor';
import {
    indexById,
    orderableLabel,
    toForecastingSettingPayload,
    validateForecastingSetting
} from '../admin-vaccine-forecasting-helper-functions';

const FIELD_NAMES = ['orderableId', 'populationSegmentId', 'dosesPerTarget', 'coveragePercentage',
    'wastagePercentage', 'bufferMonths'];

// The BUQ service's default for a setting saved without buffer months.
const DEFAULT_BUFFER_MONTHS = '1';

const byLabel = (left, right) => left.label.localeCompare(right.label);

/**
 * The forecasting settings of one program, the products and segments they refer to, and the state
 * of their add, edit and delete forms. Without a program nothing is loaded.
 */
const useForecastingSettings = ({ service, $q, loadingModalService, formatMessage, program }) => {
    const [settings, setSettings] = useState([]);
    const [orderables, setOrderables] = useState([]);
    const [segments, setSegments] = useState([]);

    const load = () => {
        if (!program) {
            setSettings([]);
            return $q.resolve();
        }
        loadingModalService.open();
        return $q.all([
            service.getForecastingSettings(program.id),
            service.getProgramOrderables(program.code),
            service.getPopulationSegments()
        ])
            .then(([loadedSettings, loadedOrderables, loadedSegments]) => {
                setSettings(loadedSettings);
                setOrderables(loadedOrderables);
                setSegments(loadedSegments);
            })
            .finally(() => loadingModalService.close());
    };

    useEffect(() => {
        load();
    }, [program?.id]);

    const orderablesById = useMemo(() => indexById(orderables), [orderables]);
    const segmentsById = useMemo(() => indexById(segments), [segments]);

    const productLabel = useCallback((id) => orderableLabel(orderablesById[id], id), [orderablesById]);
    const segmentName = useCallback((id) => segmentsById[id]?.name || id, [segmentsById]);

    const fields = useMemo(() => [
        {
            name: 'orderableId',
            labelKey: 'adminVaccineForecasting.setting.product',
            type: 'select',
            required: true,
            options: orderables
                .map((orderable) => ({ value: orderable.id, label: orderableLabel(orderable, orderable.id) }))
                .sort(byLabel)
        },
        {
            name: 'populationSegmentId',
            labelKey: 'adminVaccineForecasting.setting.segment',
            type: 'select',
            required: true,
            options: segments.map((segment) => ({ value: segment.id, label: segment.name }))
        },
        { name: 'dosesPerTarget', labelKey: 'adminVaccineForecasting.setting.dosesPerTarget', type: 'number',
            required: true },
        { name: 'coveragePercentage', labelKey: 'adminVaccineForecasting.setting.coveragePercentage',
            type: 'number', required: true },
        { name: 'wastagePercentage', labelKey: 'adminVaccineForecasting.setting.wastagePercentage',
            type: 'number', required: true },
        { name: 'bufferMonths', labelKey: 'adminVaccineForecasting.setting.bufferMonths', type: 'number',
            required: true }
    ], [orderables, segments]);

    const editor = useConfigurationEditor({
        validate: validateForecastingSetting,
        toPayload: (values) => toForecastingSettingPayload(values, values.programId),
        create: service.createForecastingSetting,
        update: service.updateForecastingSetting,
        fieldNames: FIELD_NAMES,
        onSaved: load,
        loadingModalService,
        formatMessage,
        savedMessageKey: 'adminVaccineForecasting.setting.saved'
    });

    const deletion = useConfigurationDeletion({
        remove: service.removeForecastingSetting,
        onDeleted: load,
        loadingModalService,
        formatMessage,
        deletedMessageKey: 'adminVaccineForecasting.setting.deleted'
    });

    const addSetting = () => editor.open({ programId: program.id, bufferMonths: DEFAULT_BUFFER_MONTHS });

    return { settings, fields, editor, deletion, productLabel, segmentName, addSetting };
};

export default useForecastingSettings;
