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
        .module('referencedata-commodity-type')
        .factory('CommodityTypeDataBuilder', CommodityTypeDataBuilder);

    function CommodityTypeDataBuilder() {

        CommodityTypeDataBuilder.prototype.withId = withId;
        CommodityTypeDataBuilder.prototype.withName = withName;
        CommodityTypeDataBuilder.prototype.withClassification = withClassification;
        CommodityTypeDataBuilder.prototype.withParent = withParent;
        CommodityTypeDataBuilder.prototype.build = build;

        return CommodityTypeDataBuilder;

        function CommodityTypeDataBuilder() {
            CommodityTypeDataBuilder.instanceNumber = (CommodityTypeDataBuilder.instanceNumber || 0) + 1;

            this.id = 'commodity-type-id-' + CommodityTypeDataBuilder.instanceNumber;
            this.name = 'Commodity Type ' + CommodityTypeDataBuilder.instanceNumber;
            this.classificationSystem = 'UNSPSC';
            this.classificationId = String(51201600 + CommodityTypeDataBuilder.instanceNumber);
            this.parent = null;
        }

        function withId(id) {
            this.id = id;
            return this;
        }

        function withName(name) {
            this.name = name;
            return this;
        }

        function withClassification(classificationSystem, classificationId) {
            this.classificationSystem = classificationSystem;
            this.classificationId = classificationId;
            return this;
        }

        function withParent(parent) {
            this.parent = parent;
            return this;
        }

        function build() {
            return {
                id: this.id,
                name: this.name,
                classificationSystem: this.classificationSystem,
                classificationId: this.classificationId,
                parent: this.parent
            };
        }
    }

})();
