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
     * @name admin-manufacturer-edit.controller:ManufacturerEditController
     *
     * @description
     * Adds a manufacturer, or edits the one resolved by the state.
     */
    angular
        .module('admin-manufacturer-edit')
        .controller('ManufacturerEditController', ManufacturerEditController);

    ManufacturerEditController.$inject = [
        'confirmService', 'loadingModalService', 'notificationService', 'stateTrackerService',
        'isoCountryService', 'ManufacturerResource', 'UNKNOWN_COUNTRY_CODE', 'manufacturer'
    ];

    function ManufacturerEditController(confirmService, loadingModalService, notificationService,
                                        stateTrackerService, isoCountryService, ManufacturerResource,
                                        UNKNOWN_COUNTRY_CODE, manufacturer) {
        var vm = this;

        vm.$onInit = onInit;
        vm.save = save;
        vm.goToPreviousState = stateTrackerService.goToPreviousState;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-edit.controller:ManufacturerEditController
         * @name manufacturer
         * @type {Object}
         *
         * @description
         * The manufacturer being added or edited.
         */
        vm.manufacturer = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-edit.controller:ManufacturerEditController
         * @name editMode
         * @type {Boolean}
         *
         * @description
         * True when editing a stored manufacturer, false when adding one.
         */
        vm.editMode = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-manufacturer-edit.controller:ManufacturerEditController
         * @name countries
         * @type {Array}
         *
         * @description
         * The countries offered, as {code, name}. The unknown country is offered only when it is the stored
         * value, since the server accepts it on update only when unchanged.
         */
        vm.countries = undefined;

        function onInit() {
            vm.editMode = !!manufacturer;
            vm.manufacturer = manufacturer ? manufacturer : {
                active: true
            };
            vm.countries = isoCountryService.getCountries();

            if (vm.manufacturer.countryCode === UNKNOWN_COUNTRY_CODE) {
                vm.countries = [{
                    code: UNKNOWN_COUNTRY_CODE,
                    name: isoCountryService.getName(UNKNOWN_COUNTRY_CODE)
                }].concat(vm.countries);
            }
        }

        /**
         * @ngdoc method
         * @methodOf admin-manufacturer-edit.controller:ManufacturerEditController
         * @name save
         *
         * @description
         * Asks for confirmation, then creates or updates the manufacturer. On failure, shows the server's message
         * and keeps the modal open.
         */
        function save() {
            var messagePrefix = vm.editMode ? 'adminManufacturerEdit.save' : 'adminManufacturerEdit.create';

            confirmService.confirm(messagePrefix + '.question', messagePrefix)
                .then(function() {
                    loadingModalService.open();

                    return getSavePromise(toRequestBody(vm.manufacturer))
                        .then(function() {
                            loadingModalService.close();
                            notificationService.success(messagePrefix + '.success');
                            stateTrackerService.goToPreviousState();
                        })
                        .catch(function(response) {
                            loadingModalService.close();
                            notificationService.error(getServerMessage(response) || messagePrefix + '.failure');
                        });
                });
        }

        function getSavePromise(body) {
            var resource = new ManufacturerResource();
            return vm.editMode ? resource.update(body) : resource.create(body);
        }

        // The cached resource wraps every response body, error bodies included, in a content field.
        function getServerMessage(response) {
            return response && response.data && response.data.content && response.data.content.message;
        }

        // The server rejects an empty e-mail as malformed, so blank optional fields are sent as null.
        function toRequestBody(source) {
            var body = angular.copy(source);
            body.email = blankToNull(body.email);
            body.address = blankToNull(body.address);
            return body;
        }

        function blankToNull(value) {
            return value && value.trim() ? value : null;
        }
    }
})();
