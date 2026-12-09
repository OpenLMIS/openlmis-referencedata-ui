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

import React from 'react';
import ReactDOM from 'react-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ForecastListPage from './components/ForecastListPage';
import ForecastApprovalPage from './components/ForecastApprovalPage';
import ForecastDetailPage from './components/ForecastDetailPage';

const PAGES = {
    list: ForecastListPage,
    approval: ForecastApprovalPage,
    detail: ForecastDetailPage
};

(function() {
    'use strict';

    angular
        .module('vaccine-forecast')
        .directive('vaccineForecast', vaccineForecast);

    vaccineForecast.$inject = ['loadingModalService', '$stateParams'];

    function vaccineForecast(loadingModalService, $stateParams) {
        return {
            // admin-buq's form and modal styles are reused by class name.
            template: '<div class="vaccine-forecast admin-buq"></div>',
            replace: true,
            link: function(scope, element, attributes) {
                const Page = PAGES[attributes.page];
                ReactDOM.render(
                    <>
                        <Page loadingModalService={loadingModalService} stateParams={$stateParams} />
                        <ToastContainer theme='colored' />
                    </>,
                    element[0]
                );
                scope.$on('$destroy', () => ReactDOM.unmountComponentAtNode(element[0]));
            }
        };
    }
})();
