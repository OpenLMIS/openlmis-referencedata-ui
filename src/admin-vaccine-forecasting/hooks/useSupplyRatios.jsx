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

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useConfigurationDeletion, useConfigurationEditor } from './useConfigurationEditor';
import {
    SUPPLY_RATIO_TYPES,
    indexById,
    orderableLabel,
    toSupplyRatioPayload,
    validateSupplyRatio
} from '../admin-vaccine-forecasting-helper-functions';

const FIELD_NAMES = ['vaccineOrderableId', 'supplyOrderableId', 'type', 'ratio'];

const byLabel = (left, right) => left.label.localeCompare(right.label);

const uniqueOrderableIds = (supplyRatios) => supplyRatios
    .reduce((ids, ratio) => ids.concat([ratio.vaccineOrderableId, ratio.supplyOrderableId]), [])
    .filter((id, index, ids) => ids.indexOf(id) === index);

/**
 * Every supply ratio, since they belong to no program, with the state of their add, edit and delete
 * forms. The product lists of the form come from the selected program, plus the products the
 * listed ratios already use; adding a ratio needs a program.
 */
const useSupplyRatios = ({ service, loadingModalService, formatMessage, program }) => {
    const [supplyRatios, setSupplyRatios] = useState([]);
    const [usedOrderables, setUsedOrderables] = useState([]);
    const [programOrderables, setProgramOrderables] = useState([]);

    // The ratios and the program products load independently and often together, so the loading
    // modal closes only when the last of them ends.
    const pending = useRef(0);
    const whileLoading = (promise) => {
        pending.current += 1;
        loadingModalService.open();
        return promise.finally(() => {
            pending.current -= 1;
            if (!pending.current) {
                loadingModalService.close();
            }
        });
    };

    const load = () => whileLoading(service.getSupplyRatios()
        .then((loaded) => {
            setSupplyRatios(loaded);
            return service.getOrderablesByIds(uniqueOrderableIds(loaded));
        })
        .then(setUsedOrderables));

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (!program) {
            setProgramOrderables([]);
            return undefined;
        }
        // A response for a program that is no longer selected is dropped.
        let selected = true;
        whileLoading(service.getProgramOrderables(program.code)
            .then((loaded) => {
                if (selected) {
                    setProgramOrderables(loaded);
                }
            }));
        return () => {
            selected = false;
        };
    }, [program?.id]);

    const orderablesById = useMemo(
        () => indexById(usedOrderables.concat(programOrderables)),
        [usedOrderables, programOrderables]
    );

    const productLabel = useCallback((id) => orderableLabel(orderablesById[id], id), [orderablesById]);
    const typeLabel = useCallback(
        (type) => formatMessage(`adminVaccineForecasting.supplyRatio.type.${type}`),
        [formatMessage]
    );

    const fields = useMemo(() => {
        const orderableOptions = Object.keys(orderablesById)
            .map((id) => ({ value: id, label: productLabel(id) }))
            .sort(byLabel);

        return [
            { name: 'vaccineOrderableId', labelKey: 'adminVaccineForecasting.supplyRatio.vaccine', type: 'select',
                required: true, options: orderableOptions },
            { name: 'supplyOrderableId', labelKey: 'adminVaccineForecasting.supplyRatio.supply', type: 'select',
                required: true, options: orderableOptions },
            { name: 'type', labelKey: 'adminVaccineForecasting.supplyRatio.type', type: 'select', required: true,
                options: SUPPLY_RATIO_TYPES.map((type) => ({ value: type, label: typeLabel(type) })) },
            { name: 'ratio', labelKey: 'adminVaccineForecasting.supplyRatio.ratio', type: 'number', required: true }
        ];
    }, [orderablesById, productLabel, typeLabel]);

    const editor = useConfigurationEditor({
        validate: validateSupplyRatio,
        toPayload: toSupplyRatioPayload,
        create: service.createSupplyRatio,
        update: service.updateSupplyRatio,
        fieldNames: FIELD_NAMES,
        onSaved: load,
        loadingModalService,
        formatMessage,
        savedMessageKey: 'adminVaccineForecasting.supplyRatio.saved'
    });

    const deletion = useConfigurationDeletion({
        remove: service.removeSupplyRatio,
        onDeleted: load,
        loadingModalService,
        formatMessage,
        deletedMessageKey: 'adminVaccineForecasting.supplyRatio.deleted'
    });

    return { supplyRatios, fields, editor, deletion, productLabel, typeLabel, canAdd: !!program };
};

export default useSupplyRatios;
