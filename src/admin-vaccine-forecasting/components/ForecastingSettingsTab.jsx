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
    indexById,
    orderableLabel,
    toForecastingSettingPayload,
    validateForecastingSetting
} from '../admin-vaccine-forecasting-helper-functions';

const FIELD_NAMES = ['orderableId', 'populationSegmentId', 'dosesPerTarget', 'coveragePercentage',
    'wastagePercentage', 'bufferMonths'];

const byLabel = (left, right) => left.label.localeCompare(right.label);

// The BUQ service's default for a setting saved without buffer months.
const DEFAULT_BUFFER_MONTHS = '1';

const ForecastingSettingsTab = ({ loadingModalService, formatMessage, program }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
    const $q = useMemo(() => getService('$q'), []);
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
    }, [program && program.id]);

    const orderablesById = useMemo(() => indexById(orderables), [orderables]);
    const segmentsById = useMemo(() => indexById(segments), [segments]);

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
        toPayload: (values) => toForecastingSettingPayload(values, values.programId || program.id),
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

    const productOf = (setting) => orderableLabel(orderablesById[setting.orderableId], setting.orderableId);

    const columns = useMemo(() => [
        {
            Header: formatMessage('adminVaccineForecasting.setting.product'),
            accessor: 'orderableId',
            Cell: ({ row }) => productOf(row.original)
        },
        {
            Header: formatMessage('adminVaccineForecasting.setting.segment'),
            accessor: 'populationSegmentId',
            Cell: ({ value }) => (segmentsById[value] ? segmentsById[value].name : value)
        },
        { Header: formatMessage('adminVaccineForecasting.setting.dosesPerTarget'), accessor: 'dosesPerTarget' },
        { Header: formatMessage('adminVaccineForecasting.setting.coveragePercentage'),
            accessor: 'coveragePercentage' },
        { Header: formatMessage('adminVaccineForecasting.setting.wastagePercentage'),
            accessor: 'wastagePercentage' },
        {
            Header: formatMessage('adminVaccineForecasting.setting.bufferMonths'),
            accessor: 'bufferMonths',
            Cell: ({ value }) => (value === null || value === undefined ? '' : value)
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
    ], [settings, orderablesById, segmentsById]);

    if (!program) {
        return <p>{formatMessage('adminVaccineForecasting.selectProgramFirst')}</p>;
    }

    return (
        <div className='admin-buq-row'>
            <div className='admin-buq-main'>
                <div className='admin-buq-table-header'>
                    <button
                        type='button'
                        className='add admin-buq-table-add-button'
                        onClick={() => editor.open({ programId: program.id, bufferMonths: DEFAULT_BUFFER_MONTHS })}
                    >
                        {formatMessage('adminVaccineForecasting.setting.add')}
                    </button>
                </div>
                <Table columns={columns} data={settings} />
            </div>
            <Modal isOpen={!!editor.values}>
                {editor.values &&
                    <ConfigurationModalForm
                        title={formatMessage(editor.values.id
                            ? 'adminVaccineForecasting.setting.editTitle'
                            : 'adminVaccineForecasting.setting.addTitle')}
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
                        message={formatMessage('adminVaccineForecasting.setting.deleteConfirm',
                            { product: productOf(deletion.item) })}
                        error={deletion.error}
                        onConfirm={deletion.confirm}
                        onCancel={deletion.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
        </div>
    );
};

export default ForecastingSettingsTab;
