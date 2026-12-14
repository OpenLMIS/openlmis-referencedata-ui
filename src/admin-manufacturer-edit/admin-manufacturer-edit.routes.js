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

    angular.module('admin-manufacturer-edit').config(routes);

    routes.$inject = ['modalStateProvider', 'ADMINISTRATION_RIGHTS'];

    function routes(modalStateProvider, ADMINISTRATION_RIGHTS) {
        modalStateProvider.state('openlmis.administration.manufacturers.edit', {
            controller: 'ManufacturerEditController',
            controllerAs: 'vm',
            templateUrl: 'admin-manufacturer-edit/manufacturer-edit.html',
            url: '/edit/:id',
            accessRights: [ADMINISTRATION_RIGHTS.MANUFACTURERS_MANAGE],
            resolve: {
                manufacturer: function($q, $state, $stateParams, alertService, ManufacturerResource) {
                    if (!$stateParams.id) {
                        return undefined;
                    }

                    // The cached resource resolves undefined, rather than rejecting, when the request fails.
                    return new ManufacturerResource().get($stateParams.id)
                        .then(function(manufacturer) {
                            return manufacturer ? manufacturer : $q.reject();
                        })
                        .catch(function() {
                            alertService.error('adminManufacturerEdit.notFound');
                            // A failed transition leaves the state tracker's previous state stale, so the list is
                            // named here. Reloading it lets the transition finish and close the loading modal.
                            $state.go('openlmis.administration.manufacturers', getListParams($stateParams), {
                                reload: 'openlmis.administration.manufacturers'
                            });
                            return $q.reject();
                        });
                }
            },
            parentResolves: []
        });
    }

    function getListParams(stateParams) {
        var params = angular.copy(stateParams);
        delete params.id;
        return params;
    }
})();
