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
import TableNoPagination from '../../react-components/table/table-no-pagination';
import Modal from '../../react-components/modals/Modal';
import ForecastActions from './ForecastActions';
import ForecastStatusHistory from './ForecastStatusHistory';
import ForecastSummary from './ForecastSummary';
import PrepareForecastModal from './PrepareForecastModal';
import RejectForecastModal from './RejectForecastModal';
import useAngularServices from './useAngularServices';
import { supplyColumns, vaccineColumns } from './forecastColumns';
import useForecastDetail from '../hooks/useForecastDetail';
import { useForecastReferenceData } from '../hooks/useForecastLists';
import usePrepareForecast from '../hooks/usePrepareForecast';

const ForecastDetailPage = ({ loadingModalService, stateParams }) => {
    const services = useAngularServices();
    const { formatMessage, $filter } = services;
    const referenceData = useForecastReferenceData(services);
    const detail = useForecastDetail({
        ...services,
        loadingModalService,
        referenceData,
        id: stateParams.id,
        productsWithoutSetting: stateParams.productsWithoutSetting,
        from: stateParams.from,
        filters: stateParams.filters
    });
    const prepare = usePrepareForecast({ ...services, loadingModalService, referenceData });
    const vaccines = useMemo(() => vaccineColumns(formatMessage), []);
    const supplies = useMemo(() => supplyColumns(formatMessage), []);

    // Shown once the names and the user's rights are in, so the title and actions don't change under the user.
    if (!detail.forecast || !referenceData.loaded) {
        return null;
    }

    const formatDate = (date) => $filter('openlmisDatetime')(date);

    return (
        <div className='page-responsive'>
            <ForecastSummary
                forecast={detail.forecast}
                facilityName={detail.facilityName}
                programName={detail.programName}
                productsWithoutSetting={detail.productsWithoutSetting}
                rejection={detail.latestRejection}
                formatDate={formatDate}
                formatMessage={formatMessage}
            />
            <h3>{formatMessage('vaccineForecast.vaccines')}</h3>
            <TableNoPagination columns={vaccines} data={detail.vaccines} />
            <h3>{formatMessage('vaccineForecast.supplies')}</h3>
            <TableNoPagination columns={supplies} data={detail.supplies} />
            <ForecastStatusHistory
                history={detail.history}
                formatDate={formatDate}
                formatMessage={formatMessage}
            />
            <ForecastActions
                actions={detail.actions}
                onBack={detail.back}
                onDelete={detail.deletion.open}
                onPrepare={() => prepare.open(detail.forecast)}
                onReject={detail.rejection.open}
                onTransition={detail.run}
                formatMessage={formatMessage}
            />
            <Modal isOpen={detail.rejection.isOpen}>
                {detail.rejection.isOpen &&
                    <RejectForecastModal
                        rejection={detail.rejection}
                        reasons={detail.reasons}
                        formatMessage={formatMessage}
                    />}
            </Modal>
            <Modal isOpen={detail.deletion.isOpen}>
                <div className='page-container'>
                    <div className='page-content vaccine-forecast-field'>
                        <p>{formatMessage('vaccineForecast.delete.confirm')}</p>
                    </div>
                    <div className='bottom-bar'>
                        <button type='button' className='secondary' onClick={detail.deletion.close}>
                            {formatMessage('vaccineForecast.cancel')}
                        </button>
                        <button type='button' className='danger' onClick={detail.deletion.confirm}>
                            {formatMessage('vaccineForecast.delete')}
                        </button>
                    </div>
                </div>
            </Modal>
            <Modal isOpen={!!prepare.values}>
                {prepare.values && <PrepareForecastModal prepare={prepare} fixed formatMessage={formatMessage} />}
            </Modal>
        </div>
    );
};

export default ForecastDetailPage;
