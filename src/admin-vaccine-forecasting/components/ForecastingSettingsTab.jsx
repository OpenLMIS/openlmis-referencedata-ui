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
import ConfigurationTab from './ConfigurationTab';
import useForecastingSettings from '../hooks/useForecastingSettings';

const ForecastingSettingsTab = ({ loadingModalService, formatMessage, program }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
    const $q = useMemo(() => getService('$q'), []);
    const { settings, fields, editor, deletion, productLabel, segmentName, addSetting } = useForecastingSettings({
        service, $q, loadingModalService, formatMessage, program
    });

    const columns = useMemo(() => [
        { Header: formatMessage('adminVaccineForecasting.setting.product'), accessor: 'orderableId',
            Cell: ({ value }) => productLabel(value) },
        { Header: formatMessage('adminVaccineForecasting.setting.segment'), accessor: 'populationSegmentId',
            Cell: ({ value }) => segmentName(value) },
        { Header: formatMessage('adminVaccineForecasting.setting.dosesPerTarget'), accessor: 'dosesPerTarget' },
        { Header: formatMessage('adminVaccineForecasting.setting.coveragePercentage'),
            accessor: 'coveragePercentage' },
        { Header: formatMessage('adminVaccineForecasting.setting.wastagePercentage'),
            accessor: 'wastagePercentage' },
        { Header: formatMessage('adminVaccineForecasting.setting.bufferMonths'), accessor: 'bufferMonths' }
    ], [productLabel, segmentName]);

    if (!program) {
        return <p>{formatMessage('adminVaccineForecasting.selectProgramFirst')}</p>;
    }

    return (
        <ConfigurationTab
            addLabel={formatMessage('adminVaccineForecasting.setting.add')}
            onAdd={addSetting}
            columns={columns}
            data={settings}
            fields={fields}
            editor={editor}
            deletion={deletion}
            titleKeys={{
                add: 'adminVaccineForecasting.setting.addTitle',
                edit: 'adminVaccineForecasting.setting.editTitle'
            }}
            deleteMessage={(item) => formatMessage('adminVaccineForecasting.setting.deleteConfirm',
                { product: productLabel(item.orderableId) })}
            formatMessage={formatMessage}
        />
    );
};

export default ForecastingSettingsTab;
