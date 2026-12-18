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
        'canEditTradeItem', 'orderableTradeItemService', 'genericProducts'
    ];

    function controller(orderable, $state, OrderableResource, FunctionDecorator, successNotificationKey,
                        errorNotificationKey, orderableListRelativePath, tradeItem, manufacturers, commodityTypes,
                        canEditTradeItem, orderableTradeItemService, genericProducts) {

        var vm = this,
            isNew,
            tradeItemContext;

        vm.$onInit = onInit;
        vm.goToOrderableList  = goToOrderableList;
        vm.onGenericProductChange = onGenericProductChange;
        vm.getDifferentGenericDispensingUnit = getDifferentGenericDispensingUnit;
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
            vm.isNew = isNew;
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
            vm.commodityTypes = orderableTradeItemService.getBrandCommodityTypeOptions(commodityTypes,
                genericProducts, vm.commodityTypeId);
            vm.genericCommodityTypes = orderableTradeItemService.getGenericCommodityTypeOptions(commodityTypes,
                genericProducts);
            vm.genericCommodityTypeId = undefined;
            vm.linkedCommodityType = vm.isGenericProduct ? _.findWhere(commodityTypes, {
                id: orderable.identifiers.commodityType
            }) : undefined;
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.controller:OrderableAddEditGeneralController
         * @name onGenericProductChange
         *
         * @description
         * Fills in an empty dispensing unit with the one of the selected generic product, which a brand product
         * must match to be grouped under it.
         */
        function onGenericProductChange() {
            var genericProduct = genericProducts[vm.commodityTypeId],
                dispensable = vm.orderable.dispensable;

            if (genericProduct && genericProduct.dispensable && genericProduct.dispensable.dispensingUnit
                && !(dispensable && dispensable.dispensingUnit)) {
                vm.orderable.dispensable = angular.extend({}, dispensable, {
                    dispensingUnit: genericProduct.dispensable.dispensingUnit
                });
            }
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.controller:OrderableAddEditGeneralController
         * @name getDifferentGenericDispensingUnit
         *
         * @description
         * The dispensing unit of the selected generic product, when this brand product's differs from it.
         *
         * @return {String} the generic product's dispensing unit, or undefined when they match or there is nothing
         *                  to compare
         */
        function getDifferentGenericDispensingUnit() {
            var genericProduct = vm.isGenericProduct ? undefined : genericProducts[vm.commodityTypeId],
                genericUnit = genericProduct && genericProduct.dispensable
                    ? genericProduct.dispensable.dispensingUnit : undefined,
                unit = vm.orderable.dispensable ? vm.orderable.dispensable.dispensingUnit : undefined;

            return orderableTradeItemService.isDispensingUnitDifferent(unit, genericUnit) ? genericUnit : undefined;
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
         * orderable and returns to the orderable list on success. A new generic product is linked to the selected
         * commodity type instead and gets no trade item.
         */
        function saveOrderable() {
            if (isNew) {
                applyProductType();
            }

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

        // A new product is a brand or a generic product as last chosen, also when an earlier save failed.
        function applyProductType() {
            var identifiers = angular.extend({}, vm.orderable.identifiers);
            delete identifiers.commodityType;
            if (vm.isGenericProduct) {
                identifiers = {
                    commodityType: vm.genericCommodityTypeId
                };
            }
            vm.orderable.identifiers = identifiers;
        }

    }
})();
