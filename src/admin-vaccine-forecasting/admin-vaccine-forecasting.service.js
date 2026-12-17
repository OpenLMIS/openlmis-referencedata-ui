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

    /**
     * @ngdoc service
     * @name admin-vaccine-forecasting.adminVaccineForecastingService
     *
     * @description
     * Communicates with the forecasting configuration endpoints of the BUQ service and reads the
     * orderables the configuration refers to. Lists are requested without a page size, so the BUQ
     * endpoints return every row.
     */
    angular
        .module('admin-vaccine-forecasting')
        .service('adminVaccineForecastingService', service);

    service.$inject = ['$q', '$resource', 'openlmisUrlFactory'];

    function service($q, $resource, openlmisUrlFactory) {

        var resource = $resource(openlmisUrlFactory('/api'), {}, {
            getPopulationSegments: {
                url: openlmisUrlFactory('/api/populationSegments'),
                method: 'GET'
            },
            createPopulationSegment: {
                url: openlmisUrlFactory('/api/populationSegments'),
                method: 'POST'
            },
            updatePopulationSegment: {
                url: openlmisUrlFactory('/api/populationSegments/:id'),
                method: 'PUT'
            },
            removePopulationSegment: {
                url: openlmisUrlFactory('/api/populationSegments/:id'),
                method: 'DELETE'
            },
            getForecastingSettings: {
                url: openlmisUrlFactory('/api/forecastingSettings'),
                method: 'GET'
            },
            createForecastingSetting: {
                url: openlmisUrlFactory('/api/forecastingSettings'),
                method: 'POST'
            },
            updateForecastingSetting: {
                url: openlmisUrlFactory('/api/forecastingSettings/:id'),
                method: 'PUT'
            },
            removeForecastingSetting: {
                url: openlmisUrlFactory('/api/forecastingSettings/:id'),
                method: 'DELETE'
            },
            getSupplyRatios: {
                url: openlmisUrlFactory('/api/supplyRatios'),
                method: 'GET'
            },
            createSupplyRatio: {
                url: openlmisUrlFactory('/api/supplyRatios'),
                method: 'POST'
            },
            updateSupplyRatio: {
                url: openlmisUrlFactory('/api/supplyRatios/:id'),
                method: 'PUT'
            },
            removeSupplyRatio: {
                url: openlmisUrlFactory('/api/supplyRatios/:id'),
                method: 'DELETE'
            },
            getOrderables: {
                url: openlmisUrlFactory('/api/orderables'),
                method: 'GET'
            }
        });

        this.getPopulationSegments = getPopulationSegments;
        this.createPopulationSegment = createPopulationSegment;
        this.updatePopulationSegment = updatePopulationSegment;
        this.removePopulationSegment = removePopulationSegment;
        this.getForecastingSettings = getForecastingSettings;
        this.createForecastingSetting = createForecastingSetting;
        this.updateForecastingSetting = updateForecastingSetting;
        this.removeForecastingSetting = removeForecastingSetting;
        this.getSupplyRatios = getSupplyRatios;
        this.createSupplyRatio = createSupplyRatio;
        this.updateSupplyRatio = updateSupplyRatio;
        this.removeSupplyRatio = removeSupplyRatio;
        this.getProgramOrderables = getProgramOrderables;
        this.getOrderablesByIds = getOrderablesByIds;

        function getPopulationSegments() {
            return resource.getPopulationSegments().$promise.then(toContent);
        }

        function createPopulationSegment(segment) {
            return resource.createPopulationSegment(segment).$promise;
        }

        function updatePopulationSegment(segment) {
            return resource.updatePopulationSegment(byId(segment), segment).$promise;
        }

        function removePopulationSegment(segment) {
            return resource.removePopulationSegment(byId(segment)).$promise;
        }

        function getForecastingSettings(programId) {
            return resource.getForecastingSettings({
                programId: programId
            }).$promise.then(toContent);
        }

        function createForecastingSetting(setting) {
            return resource.createForecastingSetting(setting).$promise;
        }

        function updateForecastingSetting(setting) {
            return resource.updateForecastingSetting(byId(setting), setting).$promise;
        }

        function removeForecastingSetting(setting) {
            return resource.removeForecastingSetting(byId(setting)).$promise;
        }

        function getSupplyRatios() {
            return resource.getSupplyRatios().$promise.then(toContent);
        }

        function createSupplyRatio(supplyRatio) {
            return resource.createSupplyRatio(supplyRatio).$promise;
        }

        function updateSupplyRatio(supplyRatio) {
            return resource.updateSupplyRatio(byId(supplyRatio), supplyRatio).$promise;
        }

        function removeSupplyRatio(supplyRatio) {
            return resource.removeSupplyRatio(byId(supplyRatio)).$promise;
        }

        function getProgramOrderables(programCode) {
            return resource.getOrderables({
                program: programCode
            }).$promise.then(toContent);
        }

        function getOrderablesByIds(ids) {
            if (!ids.length) {
                return $q.resolve([]);
            }
            return resource.getOrderables({
                id: ids
            }).$promise.then(toContent);
        }

        function byId(item) {
            return {
                id: item.id
            };
        }

        function toContent(page) {
            return page.content;
        }
    }
})();
