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

    angular.module('admin-commodity-type-edit').config(routes);

    routes.$inject = ['modalStateProvider', 'ADMINISTRATION_RIGHTS'];

    function routes(modalStateProvider, ADMINISTRATION_RIGHTS) {
        modalStateProvider.state('openlmis.administration.commodityTypes.edit', {
            controller: 'CommodityTypeEditController',
            controllerAs: 'vm',
            templateUrl: 'admin-commodity-type-edit/commodity-type-edit.html',
            url: '/edit/:id',
            accessRights: [ADMINISTRATION_RIGHTS.ORDERABLES_MANAGE],
            resolve: {
                commodityType: function($q, $state, $stateParams, CommodityTypeResource) {
                    if (!$stateParams.id) {
                        return undefined;
                    }

                    return new CommodityTypeResource().get($stateParams.id)
                        .catch(function(response) {
                            // A failed transition leaves the state tracker's previous state stale, so the list is
                            // named here. Reloading it lets the transition finish and close the loading modal.
                            $state.go('openlmis.administration.commodityTypes', _.omit($stateParams, 'id'), {
                                reload: 'openlmis.administration.commodityTypes'
                            });
                            return $q.reject(response);
                        });
                },
                // The parent can be any commodity type, so the form needs them all.
                allCommodityTypes: function(CommodityTypeResource) {
                    return new CommodityTypeResource().getAll();
                },
                hasTradeItems: function(commodityType, CommodityTypeResource) {
                    if (!commodityType) {
                        return false;
                    }

                    return new CommodityTypeResource().getTradeItemIds(commodityType.id)
                        .then(function(tradeItemIds) {
                            return tradeItemIds.length > 0;
                        });
                }
            },
            parentResolves: []
        });
    }
})();
