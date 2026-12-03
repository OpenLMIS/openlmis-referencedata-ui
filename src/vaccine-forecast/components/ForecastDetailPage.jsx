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
import Table from '../../react-components/table/table';
import Modal from '../../react-components/modals/Modal';
import ForecastStatusHistory from './ForecastStatusHistory';
import PrepareForecastModal from './PrepareForecastModal';
import RejectForecastModal from './RejectForecastModal';
import useAngularServices from './useAngularServices';
import useForecastDetail from '../hooks/useForecastDetail';
import { useForecastReferenceData } from '../hooks/useForecastLists';
import usePrepareForecast from '../hooks/usePrepareForecast';
import { wastageFactor } from '../vaccine-forecast-helper-functions';

const ACTION_BUTTONS = [
    { action: 'submit', className: 'primary' },
    { action: 'authorize', className: 'primary' },
    { action: 'approve', className: 'primary' }
];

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
        from: stateParams.from
    });
    const prepare = usePrepareForecast({ ...services, loadingModalService, referenceData });
    const { forecast, actions } = detail;

    const product = { Header: formatMessage('vaccineForecast.product'), accessor: 'productName',
        Cell: ({ row }) => [row.original.productCode, row.original.productName].filter(Boolean).join(' - ') };
    const vaccineColumns = useMemo(() => [
        product,
        { Header: formatMessage('vaccineForecast.dosesPerTarget'), accessor: 'dosesPerTarget' },
        { Header: formatMessage('vaccineForecast.coveragePercentage'), accessor: 'coveragePercentage' },
        { Header: formatMessage('vaccineForecast.wastagePercentage'), accessor: 'wastagePercentage' },
        { Header: formatMessage('vaccineForecast.wastageFactor'), accessor: 'wastagePercentage',
            id: 'wastageFactor', Cell: ({ value }) => wastageFactor(value) },
        { Header: formatMessage('vaccineForecast.bufferMonths'), accessor: 'bufferMonths' },
        { Header: formatMessage('vaccineForecast.targetPopulation'), accessor: 'targetPopulation' },
        { Header: formatMessage('vaccineForecast.annualDemand'), accessor: 'annualDemand' },
        { Header: formatMessage('vaccineForecast.bufferStock'), accessor: 'bufferStock' },
        { Header: formatMessage('vaccineForecast.forecastedAmount'), accessor: 'forecastedAmount' }
    ], []);
    const supplyColumns = useMemo(() => [
        product,
        { Header: formatMessage('vaccineForecast.forecastedAmount'), accessor: 'forecastedAmount' }
    ], []);

    if (!forecast) {
        return null;
    }

    const formatDate = (date) => $filter('openlmisDatetime')(date);

    return (
        <div className='page-responsive'>
            <h2>{formatMessage('vaccineForecast.detail.title', {
                facility: detail.facilityName, program: detail.programName, year: String(forecast.targetYear)
            })}</h2>
            <dl className='vaccine-forecast-summary'>
                <dt>{formatMessage('vaccineForecast.status')}</dt>
                <dd>{formatMessage(`vaccineForecast.status.${forecast.status}`)}</dd>
                <dt>{formatMessage('vaccineForecast.catchmentPopulation')}</dt>
                <dd>{forecast.catchmentPopulation}</dd>
            </dl>
            {detail.productsWithoutSetting.length > 0 &&
                <div className='vaccine-forecast-notice'>
                    <p>{formatMessage('vaccineForecast.productsWithoutSetting')}</p>
                    <ul>
                        {detail.productsWithoutSetting.map((item) => (
                            <li key={item.id}>{`${item.productCode} - ${item.fullProductName}`}</li>
                        ))}
                    </ul>
                </div>}
            <h3>{formatMessage('vaccineForecast.vaccines')}</h3>
            <Table columns={vaccineColumns} data={detail.vaccines} displayPagination={false} />
            <h3>{formatMessage('vaccineForecast.supplies')}</h3>
            <Table columns={supplyColumns} data={detail.supplies} displayPagination={false} />
            <ForecastStatusHistory history={detail.history} formatDate={formatDate} formatMessage={formatMessage} />
            <div className='vaccine-forecast-actions'>
                {actions.includes('delete') &&
                    <button type='button' className='danger' onClick={detail.deletion.open}>
                        {formatMessage('vaccineForecast.delete')}
                    </button>}
                {actions.includes('prepare') &&
                    <button type='button' onClick={() => prepare.open(forecast)}>
                        {formatMessage('vaccineForecast.prepareAgain')}
                    </button>}
                {actions.includes('reject') &&
                    <button type='button' className='danger' onClick={detail.rejection.open}>
                        {formatMessage('vaccineForecast.reject')}
                    </button>}
                {ACTION_BUTTONS.filter((button) => actions.includes(button.action)).map((button) => (
                    <button
                        key={button.action}
                        type='button'
                        className={button.className}
                        onClick={() => detail.run(button.action)}
                    >
                        {formatMessage(`vaccineForecast.${button.action}`)}
                    </button>
                ))}
            </div>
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
