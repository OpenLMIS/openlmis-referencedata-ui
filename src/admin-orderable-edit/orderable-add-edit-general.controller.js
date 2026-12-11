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
     * @name admin-orderable-edit.controller:OrderableAddEditGeneralController
     *
     * @description
     * Controller for managing orderable view screen.
     */
    angular
        .module('admin-orderable-edit')
        .controller('OrderableAddEditGeneralController', controller);

    controller.$inject = [
        'orderable', '$state', 'OrderableResource', 'FunctionDecorator', 'successNotificationKey',
        'errorNotificationKey', 'orderableListRelativePath', 'tradeItem', 'manufacturers', 'commodityTypes',
        'canEditTradeItem', 'otherProducts', 'orderableTradeItemService'
    ];

    function controller(orderable, $state, OrderableResource, FunctionDecorator, successNotificationKey,
                        errorNotificationKey, orderableListRelativePath, tradeItem, manufacturers, commodityTypes,
                        canEditTradeItem, otherProducts, orderableTradeItemService) {

        var vm = this,
            isNew,
            tradeItemContext;

        vm.$onInit = onInit;
        vm.goToOrderableList  = goToOrderableList;
        vm.saveOrderable = new FunctionDecorator()
            .decorateFunction(saveOrderable)
            .withSuccessNotification(successNotificationKey)
            .withErrorNotification(errorNotificationKey)
            .withLoading(true)
            .getDecoratedFunction();

        /**
         * @ngdoc method
         * @propertyOf admin-orderable-edit.controller:OrderableAddEditGeneralController
         * @name $onInit
         *
         * @description
         * Method that is executed on initiating OrderableAddEditGeneralController.
         */
        function onInit() {
            var currentCommodityType = orderableTradeItemService.getCurrentCommodityType(tradeItem, commodityTypes);

            vm.orderable = orderable;
            isNew = !orderable.id;
            tradeItemContext = {
                tradeItem: tradeItem,
                commodityTypes: commodityTypes,
                canEdit: canEditTradeItem
            };

            vm.isGenericProduct = orderableTradeItemService.isGenericProduct(orderable);
            vm.canEditTradeItem = canEditTradeItem;
            vm.manufacturerId = tradeItem && tradeItem.manufacturer ? tradeItem.manufacturer.id : undefined;
            vm.manufacturerOptions = orderableTradeItemService.getManufacturerOptions(manufacturers, vm.manufacturerId);
            vm.commodityTypeId = currentCommodityType ? currentCommodityType.id : undefined;
            vm.commodityTypes = _.sortBy(commodityTypes, function(commodityType) {
                return commodityType.name.toLowerCase();
            });
            vm.otherProductNames = otherProducts.map(function(product) {
                return product.fullProductName + ' (' + product.productCode + ')';
            }).join(', ');
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.controller:OrderableAddEditGeneralController
         * @name goToOrderableList
         *
         * @description
         * Redirects to orderable list screen.
         */
        function goToOrderableList() {
            $state.go(orderableListRelativePath, {}, {
                reload: true
            });
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.controller:OrderableAddEditGeneralController
         * @name saveOrderable
         *
         * @description
         * Saves the selected manufacturer and generic product on the product's trade item, then updates the
         * orderable and returns to the orderable list on success.
         */
        function saveOrderable() {
            return orderableTradeItemService
                .saveTradeItem(vm.orderable, {
                    manufacturerId: vm.manufacturerId,
                    commodityTypeId: vm.commodityTypeId
                }, tradeItemContext)
                .then(function() {
                    return new OrderableResource().update(vm.orderable);
                })
                .then(function(orderable) {
                    if (isNew) {
                        $state.go('^.edit.general', {
                            id: orderable.id
                        });
                    } else {
                        goToOrderableList();
                    }
                });
        }

    }
})();
