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
     * @name referencedata-trade-item.TradeItemResource
     *
     * @description
     * Communicates with the trade item endpoint of the OpenLMIS server.
     */
    angular
        .module('referencedata-trade-item')
        .factory('TradeItemResource', TradeItemResource);

    TradeItemResource.$inject = ['OpenlmisResource', 'classExtender', 'openlmisUrlFactory', '$resource', '$q'];

    function TradeItemResource(OpenlmisResource, classExtender, openlmisUrlFactory, $resource, $q) {

        classExtender.extend(TradeItemResource, OpenlmisResource);

        TradeItemResource.prototype.update = update;

        return TradeItemResource;

        function TradeItemResource() {
            this.super('/api/tradeItems');
            this.saveResource = $resource(openlmisUrlFactory('/api/tradeItems'), {}, {
                update: {
                    method: 'PUT'
                }
            });
        }

        /**
         * @ngdoc method
         * @methodOf referencedata-trade-item.TradeItemResource
         * @name update
         *
         * @description
         * Creates or updates the trade item. The server takes both on PUT /api/tradeItems, with the id in
         * the body only, and replaces the whole trade item: send it as it was loaded, changes applied.
         *
         * @param  {Object}  tradeItem the trade item; without an id, a new one is created
         * @return {Promise}           the saved trade item; rejects if nothing was given or the request fails
         */
        function update(tradeItem) {
            if (tradeItem) {
                return this.saveResource.update(undefined, tradeItem).$promise;
            }
            return $q.reject();
        }

    }

})();
