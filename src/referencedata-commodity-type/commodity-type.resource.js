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
     * @name referencedata-commodity-type.CommodityTypeResource
     *
     * @description
     * Communicates with the commodity type endpoint of the OpenLMIS server.
     */
    angular
        .module('referencedata-commodity-type')
        .factory('CommodityTypeResource', CommodityTypeResource);

    CommodityTypeResource.$inject = ['OpenlmisResource', 'classExtender', 'openlmisUrlFactory', '$resource', '$q'];

    function CommodityTypeResource(OpenlmisResource, classExtender, openlmisUrlFactory, $resource, $q) {

        classExtender.extend(CommodityTypeResource, OpenlmisResource);

        CommodityTypeResource.prototype.create = save;
        CommodityTypeResource.prototype.update = save;
        CommodityTypeResource.prototype.getTradeItemIds = getTradeItemIds;

        return CommodityTypeResource;

        function CommodityTypeResource() {
            this.super('/api/commodityTypes');
            this.saveResource = $resource(openlmisUrlFactory('/api/commodityTypes'), {}, {
                save: {
                    method: 'PUT'
                }
            });
            this.tradeItemsResource = $resource(openlmisUrlFactory('/api/commodityTypes/:id/tradeItems'), {}, {
                query: {
                    method: 'GET',
                    isArray: true,
                    // $resource can't hold an array of plain strings.
                    transformResponse: function(data, headers, status) {
                        return status === 200 ? angular.fromJson(data).map(function(id) {
                            return {
                                id: id
                            };
                        }) : data;
                    }
                }
            });
        }

        /**
         * @ngdoc method
         * @methodOf referencedata-commodity-type.CommodityTypeResource
         * @name save
         *
         * @description
         * Creates or updates the commodity type; available as both create and update. The server takes both on
         * PUT /api/commodityTypes, with the id in the body only.
         *
         * @param  {Object}  commodityType the commodity type; without an id, a new one is created
         * @return {Promise}               the saved commodity type; rejects if nothing was given or the request fails
         */
        function save(commodityType) {
            if (commodityType) {
                return this.saveResource.save(undefined, commodityType).$promise;
            }
            return $q.reject();
        }

        /**
         * @ngdoc method
         * @methodOf referencedata-commodity-type.CommodityTypeResource
         * @name getTradeItemIds
         *
         * @description
         * Retrieves the IDs of the trade items classified with the commodity type's classification ID.
         *
         * @param  {String}  commodityTypeId the ID of the commodity type
         * @return {Promise}                 the list of trade item IDs
         */
        function getTradeItemIds(commodityTypeId) {
            return this.tradeItemsResource.query({
                id: commodityTypeId
            }).$promise.then(function(tradeItems) {
                return tradeItems.map(function(tradeItem) {
                    return tradeItem.id;
                });
            });
        }

    }

})();
