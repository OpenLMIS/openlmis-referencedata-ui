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
     * @ngdoc controller
     * @name admin-manufacturer-list.controller:ManufacturerListController
     *
     * @description
     * Controller for the manufacturer list screen.
     */
    angular
        .module('admin-manufacturer-list')
        .controller('ManufacturerListController', controller);

    controller.$inject = [
        '$state', '$stateParams', 'messageService', 'isoCountryService', 'UNKNOWN_COUNTRY_CODE', 'manufacturers',
        'countries'
    ];

    function controller($state, $stateParams, messageService, isoCountryService, UNKNOWN_COUNTRY_CODE, manufacturers,
                        countries) {

        var vm = this;

        vm.$onInit = onInit;
        vm.search = search;
        vm.getCountryName = getCountryName;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-list.controller:ManufacturerListController
         * @name manufacturers
         * @type {Array}
         *
         * @description
         * Every manufacturer matching the filters, sorted by name.
         */
        vm.manufacturers = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-list.controller:ManufacturerListController
         * @name manufacturersPage
         * @type {Array}
         *
         * @description
         * The manufacturers on the current page, set by the pagination component.
         */
        vm.manufacturersPage = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-list.controller:ManufacturerListController
         * @name countries
         * @type {Array}
         *
         * @description
         * The countries offered in the country filter, as {code, name}.
         */
        vm.countries = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-list.controller:ManufacturerListController
         * @name countryOptions
         * @type {Array}
         *
         * @description
         * The country filter's options: the unknown country, so manufacturers to correct can be found, then the
         * countries.
         */
        vm.countryOptions = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-list.controller:ManufacturerListController
         * @name activeOptions
         * @type {Array}
         *
         * @description
         * The active filter's options, valued as the URL carries them.
         */
        vm.activeOptions = undefined;

        vm.name = undefined;
        vm.countryCode = undefined;
        vm.active = undefined;

        function onInit() {
            vm.manufacturers = manufacturers;
            vm.countries = countries;
            vm.countryOptions = [{
                code: UNKNOWN_COUNTRY_CODE,
                name: isoCountryService.getName(UNKNOWN_COUNTRY_CODE)
            }].concat(countries);
            vm.activeOptions = [{
                value: 'true',
                name: messageService.get('adminManufacturerList.activeOnly')
            }, {
                value: 'false',
                name: messageService.get('adminManufacturerList.inactiveOnly')
            }];
            vm.name = $stateParams.name;
            vm.countryCode = $stateParams.countryCode;
            vm.active = $stateParams.active;
        }

        /**
         * @ngdoc method
         * @methodOf admin-manufacturer-list.controller:ManufacturerListController
         * @name getCountryName
         *
         * @param  {String} countryCode the manufacturer's ISO country code
         * @return {String}             the country's name in the current locale
         */
        function getCountryName(countryCode) {
            return isoCountryService.getName(countryCode);
        }

        /**
         * @ngdoc method
         * @methodOf admin-manufacturer-list.controller:ManufacturerListController
         * @name search
         *
         * @description
         * Reloads the list with the filters, from the first page.
         */
        function search() {
            var stateParams = angular.copy($stateParams);

            stateParams.page = 0;
            stateParams.name = vm.name || null;
            stateParams.countryCode = vm.countryCode || null;
            stateParams.active = vm.active || null;

            $state.go('openlmis.administration.manufacturers', stateParams, {
                reload: true
            });
        }
    }

})();
