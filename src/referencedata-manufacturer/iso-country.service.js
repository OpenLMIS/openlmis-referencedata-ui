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
     * @name referencedata-manufacturer.isoCountryService
     *
     * @description
     * Names ISO 3166-1 alpha-2 countries in the user's current locale, using the browser's Intl.DisplayNames.
     * Falls back to the code where the browser or the locale can't name it.
     */
    angular
        .module('referencedata-manufacturer')
        .service('isoCountryService', service);

    service.$inject = ['messageService', 'ISO_COUNTRY_CODES', 'UNKNOWN_COUNTRY_CODE'];

    function service(messageService, ISO_COUNTRY_CODES, UNKNOWN_COUNTRY_CODE) {
        var displayNamesByLocale = {};

        this.getName = getName;
        this.getCountries = getCountries;

        /**
         * @ngdoc method
         * @methodOf referencedata-manufacturer.isoCountryService
         * @name getName
         *
         * @param  {String} code the ISO 3166-1 alpha-2 code
         * @return {String}      the country's name, or the code when it can't be named
         */
        function getName(code) {
            if (code === UNKNOWN_COUNTRY_CODE) {
                return messageService.get('referencedataManufacturer.countryUnknown');
            }

            var displayNames = getDisplayNames(messageService.getCurrentLocale());
            if (!displayNames) {
                return code;
            }

            try {
                return displayNames.of(code) || code;
            } catch (error) {
                return code;
            }
        }

        /**
         * @ngdoc method
         * @methodOf referencedata-manufacturer.isoCountryService
         * @name getCountries
         *
         * @return {Array} every code with its name, as {code, name}, sorted by name; a name that several codes share
         *                 (a browser names both AN and CW Curaçao) carries the code
         */
        function getCountries() {
            var countries = ISO_COUNTRY_CODES.map(function(code) {
                    return {
                        code: code,
                        name: getName(code)
                    };
                }),
                countByName = {};

            countries.forEach(function(country) {
                countByName[country.name] = (countByName[country.name] || 0) + 1;
            });

            return countries
                .map(function(country) {
                    return countByName[country.name] > 1 ? {
                        code: country.code,
                        name: country.name + ' (' + country.code + ')'
                    } : country;
                })
                .sort(function(left, right) {
                    return left.name.localeCompare(right.name);
                });
        }

        function getDisplayNames(locale) {
            if (!locale || typeof Intl === 'undefined' || !Intl.DisplayNames) {
                return undefined;
            }

            var tag = String(locale).replace(/_/g, '-');
            if (!displayNamesByLocale.hasOwnProperty(tag)) {
                try {
                    displayNamesByLocale[tag] = new Intl.DisplayNames([tag], {
                        type: 'region'
                    });
                } catch (error) {
                    displayNamesByLocale[tag] = undefined;
                }
            }
            return displayNamesByLocale[tag];
        }
    }
})();
