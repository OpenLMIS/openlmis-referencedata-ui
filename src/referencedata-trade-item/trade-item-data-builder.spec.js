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
        .module('referencedata-trade-item')
        .factory('TradeItemDataBuilder', TradeItemDataBuilder);

    function TradeItemDataBuilder() {

        TradeItemDataBuilder.prototype.withId = withId;
        TradeItemDataBuilder.prototype.withoutId = withoutId;
        TradeItemDataBuilder.prototype.withGtin = withGtin;
        TradeItemDataBuilder.prototype.withManufacturer = withManufacturer;
        TradeItemDataBuilder.prototype.withClassifications = withClassifications;
        TradeItemDataBuilder.prototype.build = build;

        return TradeItemDataBuilder;

        function TradeItemDataBuilder() {
            TradeItemDataBuilder.instanceNumber = (TradeItemDataBuilder.instanceNumber || 0) + 1;

            this.id = 'trade-item-id-' + TradeItemDataBuilder.instanceNumber;
            this.gtin = null;
            this.manufacturer = null;
            this.manufacturerOfTradeItem = null;
            this.classifications = [];
        }

        function withId(id) {
            this.id = id;
            return this;
        }

        function withoutId() {
            this.id = undefined;
            return this;
        }

        function withGtin(gtin) {
            this.gtin = gtin;
            return this;
        }

        function withManufacturer(manufacturer) {
            this.manufacturer = manufacturer ? {
                id: manufacturer.id,
                code: manufacturer.code,
                name: manufacturer.name
            } : null;
            this.manufacturerOfTradeItem = manufacturer ? manufacturer.name : null;
            return this;
        }

        function withClassifications(classifications) {
            this.classifications = classifications;
            return this;
        }

        function build() {
            return {
                id: this.id,
                gtin: this.gtin,
                manufacturer: this.manufacturer,
                manufacturerOfTradeItem: this.manufacturerOfTradeItem,
                classifications: this.classifications
            };
        }
    }

})();
