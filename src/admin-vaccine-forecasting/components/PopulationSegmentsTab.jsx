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
import BreakableCell from '../../react-components/BreakableCell';
import getService from '../../react-components/utils/angular-utils';
import ConfigurationModalForm from './ConfigurationModalForm';
import DeleteConfirmation from './DeleteConfirmation';
import RowActions from './RowActions';
import { useConfigurationDeletion, useConfigurationEditor } from '../hooks/useConfigurationEditor';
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

const PopulationSegmentsTab = ({ loadingModalService, formatMessage }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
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

    const columns = useMemo(() => [
        { Header: formatMessage('adminVaccineForecasting.segment.code'), accessor: 'code' },
        {
            Header: formatMessage('adminVaccineForecasting.segment.name'),
            accessor: 'name',
            Cell: ({ cell }) => <BreakableCell cell={cell} />
        },
        { Header: formatMessage('adminVaccineForecasting.segment.populationPercentage'),
            accessor: 'populationPercentage' },
        {
            Header: formatMessage('adminVaccineForecasting.segment.description'),
            accessor: 'description',
            Cell: ({ cell }) => <BreakableCell cell={cell} />
        },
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
    ], [segments]);

    return (
        <div className='admin-buq-row'>
            <div className='admin-buq-main'>
                <div className='admin-buq-table-header'>
                    <button
                        type='button'
                        className='add admin-buq-table-add-button'
                        onClick={() => editor.open({})}
                    >
                        {formatMessage('adminVaccineForecasting.segment.add')}
                    </button>
                </div>
                <Table columns={columns} data={segments} />
            </div>
            <Modal isOpen={!!editor.values}>
                {editor.values &&
                    <ConfigurationModalForm
                        title={formatMessage(editor.values.id
                            ? 'adminVaccineForecasting.segment.editTitle'
                            : 'adminVaccineForecasting.segment.addTitle')}
                        submitText={formatMessage('adminVaccineForecasting.save')}
                        fields={FIELDS}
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
                        message={formatMessage('adminVaccineForecasting.segment.deleteConfirm',
                            { name: deletion.item.name })}
                        error={deletion.error}
                        onConfirm={deletion.confirm}
                        onCancel={deletion.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
        </div>
    );
};

export default PopulationSegmentsTab;
