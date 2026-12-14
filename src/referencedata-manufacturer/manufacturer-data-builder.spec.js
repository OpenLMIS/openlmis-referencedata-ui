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
        .module('referencedata-manufacturer')
        .factory('ManufacturerDataBuilder', ManufacturerDataBuilder);

    function ManufacturerDataBuilder() {

        ManufacturerDataBuilder.prototype.withId = withId;
        ManufacturerDataBuilder.prototype.withCode = withCode;
        ManufacturerDataBuilder.prototype.withName = withName;
        ManufacturerDataBuilder.prototype.withCountryCode = withCountryCode;
        ManufacturerDataBuilder.prototype.withActive = withActive;
        ManufacturerDataBuilder.prototype.build = build;

        return ManufacturerDataBuilder;

        function ManufacturerDataBuilder() {
            ManufacturerDataBuilder.instanceNumber = (ManufacturerDataBuilder.instanceNumber || 0) + 1;

            this.id = 'manufacturer-id-' + ManufacturerDataBuilder.instanceNumber;
            this.code = 'M-' + ManufacturerDataBuilder.instanceNumber;
            this.name = 'Manufacturer ' + ManufacturerDataBuilder.instanceNumber;
            this.countryCode = 'US';
            this.active = true;
            this.address = null;
            this.email = null;
        }

        function withId(id) {
            this.id = id;
            return this;
        }

        function withCode(code) {
            this.code = code;
            return this;
        }

        function withName(name) {
            this.name = name;
            return this;
        }

        function withCountryCode(countryCode) {
            this.countryCode = countryCode;
            return this;
        }

        function withActive(active) {
            this.active = active;
            return this;
        }

        function build() {
            return {
                id: this.id,
                code: this.code,
                name: this.name,
                countryCode: this.countryCode,
                active: this.active,
                address: this.address,
                email: this.email
            };
        }
    }

})();
