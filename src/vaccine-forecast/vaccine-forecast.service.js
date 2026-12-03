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
     * @name vaccine-forecast.vaccineForecastService
     *
     * @description
     * Communicates with the forecast endpoints of the BUQ service, and reads the orderables and the
     * rejection reasons a forecast refers to. Lists are requested without a page size, so the
     * endpoints return every row.
     */
    angular
        .module('vaccine-forecast')
        .service('vaccineForecastService', service);

    service.$inject = ['$q', '$resource', 'openlmisUrlFactory'];

    function service($q, $resource, openlmisUrlFactory) {

        var resource = $resource(openlmisUrlFactory('/api/forecasts/:id'), {}, {
            search: {
                url: openlmisUrlFactory('/api/forecasts'),
                method: 'GET'
            },
            getForApproval: {
                url: openlmisUrlFactory('/api/forecasts/forApproval'),
                method: 'GET'
            },
            prepare: {
                url: openlmisUrlFactory('/api/forecasts/prepare'),
                method: 'POST'
            },
            transition: {
                url: openlmisUrlFactory('/api/forecasts/:id/:action'),
                method: 'POST'
            },
            getRejectionReasons: {
                url: openlmisUrlFactory('/api/rejectionReasons'),
                method: 'GET'
            },
            getOrderables: {
                url: openlmisUrlFactory('/api/orderables'),
                method: 'GET'
            }
        });

        this.search = search;
        this.getForApproval = getForApproval;
        this.get = get;
        this.prepare = prepare;
        this.submit = transition('submit');
        this.authorize = transition('authorize');
        this.approve = transition('approve');
        this.reject = reject;
        this.remove = remove;
        this.getRejectionReasons = getRejectionReasons;
        this.getOrderablesByIds = getOrderablesByIds;

        function search(filters) {
            var params = {};
            ['facilityId', 'programId', 'targetYear'].forEach(function(name) {
                if (isSet(filters[name])) {
                    params[name] = filters[name];
                }
            });
            if (filters.status && filters.status.length) {
                params.status = filters.status;
            }
            return resource.search(params).$promise.then(toContent);
        }

        function getForApproval(programId) {
            return resource.getForApproval({
                programId: programId
            }).$promise.then(toContent);
        }

        function get(id) {
            return resource.get({
                id: id
            }).$promise;
        }

        function prepare(request) {
            var body = {
                facilityId: request.facilityId,
                programId: request.programId,
                targetYear: request.targetYear
            };
            if (isSet(request.catchmentPopulation)) {
                body.catchmentPopulation = request.catchmentPopulation;
            }
            return resource.prepare(body).$promise;
        }

        function transition(action) {
            return function(id) {
                return resource.transition({
                    id: id,
                    action: action
                }, {}).$promise;
            };
        }

        function reject(id, rejection) {
            return resource.transition({
                id: id,
                action: 'reject'
            }, rejection).$promise;
        }

        function remove(id) {
            return resource.delete({
                id: id
            }).$promise;
        }

        function getRejectionReasons() {
            return resource.getRejectionReasons().$promise.then(toContent);
        }

        function getOrderablesByIds(ids) {
            if (!ids.length) {
                return $q.resolve([]);
            }
            return resource.getOrderables({
                id: ids
            }).$promise.then(toContent);
        }

        function isSet(value) {
            return value !== undefined && value !== null && value !== '';
        }

        function toContent(page) {
            return page.content;
        }
    }
})();
