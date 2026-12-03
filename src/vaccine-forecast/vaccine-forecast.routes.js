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

(function() {
    'use strict';

    angular
        .module('vaccine-forecast')
        .config(routes);

    routes.$inject = ['$stateProvider', 'VACCINE_FORECAST_RIGHTS'];

    function routes($stateProvider, VACCINE_FORECAST_RIGHTS) {
        var workflowRights = [
            VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_PREPARE,
            VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_SUBMIT,
            VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_AUTHORIZE,
            VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_APPROVE
        ];

        // No rights of its own: the menu shows when one of its children does.
        $stateProvider.state('openlmis.vaccineForecasting', {
            abstract: true,
            showInNavigation: true,
            priority: 994,
            label: 'vaccineForecast.label',
            url: '/vaccine-forecasting',
            template: '<div ui-view></div>'
        });

        $stateProvider.state('openlmis.vaccineForecasting.forecasts', {
            url: '/forecasts',
            label: 'vaccineForecast.forecasts.label',
            showInNavigation: true,
            priority: 2,
            isOffline: false,
            accessRights: workflowRights,
            params: {
                filters: null
            },
            views: {
                '@': {
                    templateUrl: 'vaccine-forecast/vaccine-forecast-list.html'
                }
            }
        });

        $stateProvider.state('openlmis.vaccineForecasting.approval', {
            url: '/approvals',
            label: 'vaccineForecast.approval.label',
            showInNavigation: true,
            priority: 1,
            isOffline: false,
            accessRights: [VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_APPROVE],
            params: {
                programId: null
            },
            views: {
                '@': {
                    templateUrl: 'vaccine-forecast/vaccine-forecast-approval.html'
                }
            }
        });

        $stateProvider.state('openlmis.vaccineForecasting.forecast', {
            url: '/forecasts/:id?from',
            label: 'vaccineForecast.detail.label',
            isOffline: false,
            accessRights: workflowRights,
            params: {
                productsWithoutSetting: null,
                filters: null
            },
            views: {
                '@': {
                    templateUrl: 'vaccine-forecast/vaccine-forecast-detail.html'
                }
            }
        });
    }
})();
