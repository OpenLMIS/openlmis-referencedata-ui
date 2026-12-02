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
import BreakableCell from '../../react-components/BreakableCell';
import getService from '../../react-components/utils/angular-utils';
import ConfigurationTab from './ConfigurationTab';
import usePopulationSegments from '../hooks/usePopulationSegments';

const breakable = ({ cell }) => <BreakableCell cell={cell} />;

const PopulationSegmentsTab = ({ loadingModalService, formatMessage }) => {
    const service = useMemo(() => getService('adminVaccineForecastingService'), []);
    const { segments, fields, editor, deletion } = usePopulationSegments({
        service, loadingModalService, formatMessage
    });

    const columns = useMemo(() => [
        { Header: formatMessage('adminVaccineForecasting.segment.code'), accessor: 'code' },
        { Header: formatMessage('adminVaccineForecasting.segment.name'), accessor: 'name', Cell: breakable },
        { Header: formatMessage('adminVaccineForecasting.segment.populationPercentage'),
            accessor: 'populationPercentage' },
        { Header: formatMessage('adminVaccineForecasting.segment.description'), accessor: 'description',
            Cell: breakable }
    ], []);

    return (
        <ConfigurationTab
            addLabel={formatMessage('adminVaccineForecasting.segment.add')}
            onAdd={() => editor.open({})}
            columns={columns}
            data={segments}
            fields={fields}
            editor={editor}
            deletion={deletion}
            titleKeys={{
                add: 'adminVaccineForecasting.segment.addTitle',
                edit: 'adminVaccineForecasting.segment.editTitle'
            }}
            deleteMessage={(item) => formatMessage('adminVaccineForecasting.segment.deleteConfirm', { name: item.name })}
            formatMessage={formatMessage}
        />
    );
};

export default PopulationSegmentsTab;
