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

import React, { useCallback } from 'react';
import Modal from '../../react-components/modals/Modal';
import ForecastFilters from './ForecastFilters';
import ForecastTable from './ForecastTable';
import PrepareForecastModal from './PrepareForecastModal';
import useAngularServices from './useAngularServices';
import { useForecastList, useForecastReferenceData } from '../hooks/useForecastLists';
import usePrepareForecast from '../hooks/usePrepareForecast';

const ForecastListPage = ({ loadingModalService, stateParams }) => {
    const services = useAngularServices();
    const { formatMessage, $state, $filter } = services;
    const referenceData = useForecastReferenceData(services);
    const list = useForecastList({
        ...services, loadingModalService, referenceData, initialFilters: stateParams.filters
    });
    const prepare = usePrepareForecast({ ...services, loadingModalService, referenceData });
    const view = useCallback(
        (id) => $state.go('openlmis.vaccineForecasting.forecast', { id, filters: list.filters }),
        [list.filters]
    );

    return (
        <div className='page-responsive'>
            <h2>{formatMessage('vaccineForecast.forecasts.label')}</h2>
            <ForecastFilters
                list={list}
                canPrepare={prepare.facilities.length > 0}
                onPrepare={() => prepare.open()}
                formatMessage={formatMessage}
            />
            <ForecastTable
                forecasts={list.forecasts}
                onView={view}
                formatDate={(date) => $filter('openlmisDatetime')(date)}
                formatMessage={formatMessage}
            />
            <Modal isOpen={!!prepare.values}>
                {prepare.values && <PrepareForecastModal prepare={prepare} formatMessage={formatMessage} />}
            </Modal>
        </div>
    );
};

export default ForecastListPage;
