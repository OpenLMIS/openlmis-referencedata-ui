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

    angular.module('admin-manufacturer-list').config(routes);

    routes.$inject = ['$stateProvider', 'ADMINISTRATION_RIGHTS'];

    function routes($stateProvider, ADMINISTRATION_RIGHTS) {

        $stateProvider.state('openlmis.administration.manufacturers', {
            showInNavigation: true,
            isOffline: true,
            label: 'adminManufacturerList.manufacturers',
            url: '/manufacturers?name&countryCode&active&page&size',
            controller: 'ManufacturerListController',
            templateUrl: 'admin-manufacturer-list/manufacturer-list.html',
            controllerAs: 'vm',
            accessRights: [ADMINISTRATION_RIGHTS.MANUFACTURERS_MANAGE],
            resolve: {
                manufacturers: function($q, $stateParams, paginationService, offlineService, alertService,
                    ManufacturerResource) {
                    return paginationService.registerList(null, $stateParams, function(stateParams) {
                        return new ManufacturerResource().getAll()
                            .then(function(documents) {
                                var manufacturers = unwrapCachedDocuments(documents);

                                // Offline, a cache that was never filled reads as an empty list.
                                if (!manufacturers.length && offlineService.isOffline()) {
                                    alertService.error('referencedataManufacturer.notCachedOfflineError');
                                    return $q.reject();
                                }

                                return sortByName(filterManufacturers(manufacturers, stateParams));
                            });
                    });
                },
                countries: function(isoCountryService) {
                    return isoCountryService.getCountries();
                }
            }
        });
    }

    // After a save the cached resource stores {id, object: …}: the new record on create, the previously stored one on
    // update (nested once more when it wasn't cached). The next online load replaces it with the plain record.
    function unwrapCachedDocuments(documents) {
        return documents
            .map(function(document) {
                var manufacturer = document;
                while (manufacturer && manufacturer.object) {
                    manufacturer = manufacturer.object;
                }
                return manufacturer;
            })
            .filter(function(manufacturer) {
                return manufacturer && typeof manufacturer.name === 'string';
            });
    }

    // The whole list is loaded and filtered here, so the screen works the same offline, from the cached copy.
    function filterManufacturers(manufacturers, params) {
        var name = params.name ? params.name.trim().toLowerCase() : '';

        return manufacturers.filter(function(manufacturer) {
            return (!name || manufacturer.name.toLowerCase().indexOf(name) !== -1)
                && (!params.countryCode || manufacturer.countryCode === params.countryCode)
                && (!params.active || String(manufacturer.active) === params.active);
        });
    }

    function sortByName(manufacturers) {
        return manufacturers.sort(function(left, right) {
            return left.name.toLowerCase().localeCompare(right.name.toLowerCase());
        });
    }
})();
