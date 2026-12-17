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
     * @name admin-commodity-type-list.controller:CommodityTypeListController
     *
     * @description
     * Controller for the commodity type list screen.
     */
    angular
        .module('admin-commodity-type-list')
        .controller('CommodityTypeListController', controller);

    controller.$inject = ['$state', '$stateParams', 'commodityTypes'];

    function controller($state, $stateParams, commodityTypes) {

        var vm = this;

        vm.$onInit = onInit;
        vm.search = search;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-list.controller:CommodityTypeListController
         * @name commodityTypes
         * @type {Array}
         *
         * @description
         * The commodity types on the current page.
         */
        vm.commodityTypes = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-list.controller:CommodityTypeListController
         * @name name
         * @type {String}
         *
         * @description
         * The name filter.
         */
        vm.name = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-list.controller:CommodityTypeListController
         * @name classificationId
         * @type {String}
         *
         * @description
         * The classification ID filter.
         */
        vm.classificationId = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-list.controller:CommodityTypeListController
         * @name sortOptions
         * @type {Object}
         *
         * @description
         * The columns the list can be sorted by: display names mapped to the sort parameter.
         */
        vm.sortOptions = {
            'adminCommodityTypeList.name': ['name'],
            'adminCommodityTypeList.classificationSystem': ['classificationSystem'],
            'adminCommodityTypeList.classificationId': ['classificationId'],
            'adminCommodityTypeList.parent': ['parent.name']
        };

        function onInit() {
            vm.commodityTypes = commodityTypes;
            vm.name = $stateParams.name;
            vm.classificationId = $stateParams.classificationId;
        }

        /**
         * @ngdoc method
         * @methodOf admin-commodity-type-list.controller:CommodityTypeListController
         * @name search
         *
         * @description
         * Reloads the list with the filters, from the first page.
         */
        function search() {
            var stateParams = angular.copy($stateParams);

            stateParams.page = 0;
            stateParams.name = vm.name || null;
            stateParams.classificationId = vm.classificationId || null;

            $state.go('openlmis.administration.commodityTypes', stateParams, {
                reload: true
            });
        }
    }

})();
