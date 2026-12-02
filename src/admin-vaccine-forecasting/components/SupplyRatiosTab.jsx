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
import useSupplyRatios from '../hooks/useSupplyRatios';

const SupplyRatiosTab = ({ loadingModalService, formatMessage, program }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
    const { supplyRatios, fields, editor, deletion, productLabel, typeLabel, canAdd } = useSupplyRatios({
        service, loadingModalService, formatMessage, program
    });

    const columns = useMemo(() => [
        { Header: formatMessage('adminVaccineForecasting.supplyRatio.vaccine'), accessor: 'vaccineOrderableId',
            Cell: ({ value }) => productLabel(value) },
        { Header: formatMessage('adminVaccineForecasting.supplyRatio.supply'), accessor: 'supplyOrderableId',
            Cell: ({ value }) => productLabel(value) },
        { Header: formatMessage('adminVaccineForecasting.supplyRatio.type'), accessor: 'type',
            Cell: ({ value }) => typeLabel(value) },
        { Header: formatMessage('adminVaccineForecasting.supplyRatio.ratio'), accessor: 'ratio' }
    ], [productLabel, typeLabel]);

    return (
        <ConfigurationTab
            addLabel={formatMessage('adminVaccineForecasting.supplyRatio.add')}
            onAdd={() => editor.open({})}
            addHint={canAdd ? null : formatMessage('adminVaccineForecasting.selectProgramToAdd')}
            columns={columns}
            data={supplyRatios}
            fields={fields}
            editor={editor}
            deletion={deletion}
            titleKeys={{
                add: 'adminVaccineForecasting.supplyRatio.addTitle',
                edit: 'adminVaccineForecasting.supplyRatio.editTitle'
            }}
            deleteMessage={(item) => formatMessage('adminVaccineForecasting.supplyRatio.deleteConfirm', {
                vaccine: productLabel(item.vaccineOrderableId),
                supply: productLabel(item.supplyOrderableId)
            })}
            formatMessage={formatMessage}
        />
    );
};

export default SupplyRatiosTab;
