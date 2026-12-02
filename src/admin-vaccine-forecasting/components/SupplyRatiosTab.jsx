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
import Table from '../../react-components/table/table';
import Modal from '../../react-components/modals/Modal';
import getService from '../../react-components/utils/angular-utils';
import ConfigurationModalForm from './ConfigurationModalForm';
import DeleteConfirmation from './DeleteConfirmation';
import RowActions from './RowActions';
import { useConfigurationDeletion, useConfigurationEditor } from '../hooks/useConfigurationEditor';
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
 * Supply ratios belong to no program, so all of them are listed. The product lists of the form come
 * from the selected program, plus the products the listed ratios already use.
 */
const SupplyRatiosTab = ({ loadingModalService, formatMessage, program }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
    const [supplyRatios, setSupplyRatios] = useState([]);
    const [usedOrderables, setUsedOrderables] = useState([]);
    const [programOrderables, setProgramOrderables] = useState([]);

    const load = () => {
        loadingModalService.open();
        return service.getSupplyRatios()
            .then((loaded) => {
                setSupplyRatios(loaded);
                return service.getOrderablesByIds(uniqueOrderableIds(loaded));
            })
            .then(setUsedOrderables)
            .finally(() => loadingModalService.close());
    };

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
        loadingModalService.open();
        service.getProgramOrderables(program.code)
            .then((loaded) => {
                if (selected) {
                    setProgramOrderables(loaded);
                }
            })
            .finally(() => loadingModalService.close());
        return () => {
            selected = false;
        };
    }, [program && program.id]);

    const orderablesById = useMemo(
        () => indexById(usedOrderables.concat(programOrderables)),
        [usedOrderables, programOrderables]
    );

    const labelOf = (id) => orderableLabel(orderablesById[id], id);

    const typeOptions = SUPPLY_RATIO_TYPES.map((type) => ({
        value: type,
        label: formatMessage(`adminVaccineForecasting.supplyRatio.type.${type}`)
    }));

    const fields = useMemo(() => {
        const orderableOptions = Object.keys(orderablesById)
            .map((id) => ({ value: id, label: labelOf(id) }))
            .sort(byLabel);

        return [
            { name: 'vaccineOrderableId', labelKey: 'adminVaccineForecasting.supplyRatio.vaccine', type: 'select',
                required: true, options: orderableOptions },
            { name: 'supplyOrderableId', labelKey: 'adminVaccineForecasting.supplyRatio.supply', type: 'select',
                required: true, options: orderableOptions },
            { name: 'type', labelKey: 'adminVaccineForecasting.supplyRatio.type', type: 'select', required: true,
                options: typeOptions },
            { name: 'ratio', labelKey: 'adminVaccineForecasting.supplyRatio.ratio', type: 'number', required: true }
        ];
    }, [orderablesById]);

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

    const columns = useMemo(() => [
        {
            Header: formatMessage('adminVaccineForecasting.supplyRatio.vaccine'),
            accessor: 'vaccineOrderableId',
            Cell: ({ value }) => labelOf(value)
        },
        {
            Header: formatMessage('adminVaccineForecasting.supplyRatio.supply'),
            accessor: 'supplyOrderableId',
            Cell: ({ value }) => labelOf(value)
        },
        {
            Header: formatMessage('adminVaccineForecasting.supplyRatio.type'),
            accessor: 'type',
            Cell: ({ value }) => formatMessage(`adminVaccineForecasting.supplyRatio.type.${value}`)
        },
        { Header: formatMessage('adminVaccineForecasting.supplyRatio.ratio'), accessor: 'ratio' },
        {
            Header: formatMessage('adminVaccineForecasting.actions'),
            accessor: 'id',
            Cell: ({ row }) => (
                <RowActions
                    onEdit={() => editor.open({ ...row.original })}
                    onDelete={() => deletion.open(row.original)}
                    formatMessage={formatMessage}
                />
            )
        }
    ], [supplyRatios, orderablesById]);

    return (
        <div className='admin-buq-row'>
            <div className='admin-buq-main'>
                <div className='admin-buq-table-header'>
                    <button
                        type='button'
                        className={`add admin-buq-table-add-button ${program ? '' : 'disabled-button'}`}
                        disabled={!program}
                        onClick={() => editor.open({})}
                    >
                        {formatMessage('adminVaccineForecasting.supplyRatio.add')}
                    </button>
                    {!program && <span>{formatMessage('adminVaccineForecasting.selectProgramToAdd')}</span>}
                </div>
                <Table columns={columns} data={supplyRatios} />
            </div>
            <Modal isOpen={!!editor.values}>
                {editor.values &&
                    <ConfigurationModalForm
                        title={formatMessage(editor.values.id
                            ? 'adminVaccineForecasting.supplyRatio.editTitle'
                            : 'adminVaccineForecasting.supplyRatio.addTitle')}
                        submitText={formatMessage('adminVaccineForecasting.save')}
                        fields={fields}
                        values={editor.values}
                        errors={editor.errors}
                        formError={editor.formError}
                        onChange={editor.change}
                        onSubmit={editor.submit}
                        onCancel={editor.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
            <Modal isOpen={!!deletion.item}>
                {deletion.item &&
                    <DeleteConfirmation
                        message={formatMessage('adminVaccineForecasting.supplyRatio.deleteConfirm', {
                            vaccine: labelOf(deletion.item.vaccineOrderableId),
                            supply: labelOf(deletion.item.supplyOrderableId)
                        })}
                        error={deletion.error}
                        onConfirm={deletion.confirm}
                        onCancel={deletion.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
        </div>
    );
};

export default SupplyRatiosTab;
