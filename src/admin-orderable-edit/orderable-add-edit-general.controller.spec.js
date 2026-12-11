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

describe('OrderableAddEditGeneralController', function() {

    beforeEach(function() {
        module('admin-orderable-edit', function($provide) {
            $provide.service('notificationService', function() {
                return jasmine.createSpyObj('notificationService', ['success', 'error']);
            });
        });

        inject(function($injector) {
            this.$controller = $injector.get('$controller');
            this.confirmService = $injector.get('confirmService');
            this.$state = $injector.get('$state');
            this.OrderableDataBuilder = $injector.get('OrderableDataBuilder');
            this.OrderableResource = $injector.get('OrderableResource');
            this.$q = $injector.get('$q');
            this.$rootScope = $injector.get('$rootScope');
            this.FunctionDecorator = $injector.get('FunctionDecorator');
            this.orderableTradeItemService = $injector.get('orderableTradeItemService');
            this.TradeItemDataBuilder = $injector.get('TradeItemDataBuilder');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
        });

        this.orderable = new this.OrderableDataBuilder().buildJson();
        this.successNotificationKey = 'successMessage.key';
        this.errorNotificationKey = 'errorMessage.key';
        this.orderableListRelativePath = 'orderable.list.relative.path';

        spyOn(this.$state, 'go');
        spyOn(this.OrderableResource.prototype, 'update').andReturn(this.$q.resolve(this.orderable));
        spyOn(this.FunctionDecorator.prototype, 'withSuccessNotification').andCallThrough();
        spyOn(this.FunctionDecorator.prototype, 'withErrorNotification').andCallThrough();

        this.acme = new this.ManufacturerDataBuilder().withName('Acme')
            .build();
        this.inactive = new this.ManufacturerDataBuilder().withName('Closed Ltd')
            .withActive(false)
            .build();
        this.polio = new this.CommodityTypeDataBuilder().withName('Polio')
            .withClassification('UNSPSC', '51201616')
            .build();
        this.bcg = new this.CommodityTypeDataBuilder().withName('BCG')
            .withClassification('UNSPSC', '51201647')
            .build();
        this.tradeItem = new this.TradeItemDataBuilder()
            .withManufacturer(this.acme)
            .withClassifications([{
                classificationSystem: 'UNSPSC',
                classificationId: '51201647'
            }])
            .build();
        this.orderable.identifiers = {
            tradeItem: this.tradeItem.id
        };
        this.manufacturers = [this.inactive, this.acme];
        this.commodityTypes = [this.polio, this.bcg];
        this.otherProducts = [];
        this.canEditTradeItem = true;

        var test = this;
        spyOn(this.orderableTradeItemService, 'saveTradeItem').andCallFake(function(orderable) {
            return test.$q.resolve(orderable);
        });

        this.initController = function() {
            this.vm = this.$controller('OrderableAddEditGeneralController', {
                orderable: this.orderable,
                successNotificationKey: this.successNotificationKey,
                errorNotificationKey: this.errorNotificationKey,
                orderableListRelativePath: this.orderableListRelativePath,
                tradeItem: this.tradeItem,
                manufacturers: this.manufacturers,
                commodityTypes: this.commodityTypes,
                canEditTradeItem: this.canEditTradeItem,
                otherProducts: this.otherProducts
            });
            this.vm.$onInit();
        };

        this.initController();
    });

    describe('onInit', function() {

        it('should expose orderable', function() {
            expect(this.vm.orderable).toEqual(this.orderable);
        });

        it('should decorate with correct success message', function() {
            expect(this.FunctionDecorator.prototype.withSuccessNotification)
                .toHaveBeenCalledWith(this.successNotificationKey);
        });

        it('should decorate with correct error message', function() {
            expect(this.FunctionDecorator.prototype.withErrorNotification)
                .toHaveBeenCalledWith(this.errorNotificationKey);
        });

        it('should initialise the selects from the trade item', function() {
            expect(this.vm.manufacturerId).toEqual(this.acme.id);
            expect(this.vm.commodityTypeId).toEqual(this.bcg.id);
            expect(this.vm.manufacturerOptions).toEqual([this.acme]);
            expect(this.vm.commodityTypes).toEqual([this.bcg, this.polio]);
        });

        it('should leave the selects empty without a trade item', function() {
            this.tradeItem = undefined;
            this.orderable.identifiers = {};

            this.initController();

            expect(this.vm.manufacturerId).toBeUndefined();
            expect(this.vm.commodityTypeId).toBeUndefined();
        });

        it('should expose isGenericProduct for a product with identifiers.commodityType', function() {
            expect(this.vm.isGenericProduct).toBe(false);

            this.orderable.identifiers = {
                commodityType: this.bcg.id
            };
            this.initController();

            expect(this.vm.isGenericProduct).toBe(true);
        });

        it('should expose canEditTradeItem from the resolve', function() {
            expect(this.vm.canEditTradeItem).toBe(true);

            this.canEditTradeItem = false;
            this.initController();

            expect(this.vm.canEditTradeItem).toBe(false);
        });

        it('should expose the other products\' names', function() {
            this.otherProducts = [
                new this.OrderableDataBuilder().withFullProductName('Alpha')
                    .withProductCode('A1')
                    .buildJson(),
                new this.OrderableDataBuilder().withFullProductName('Zeta')
                    .withProductCode('Z1')
                    .buildJson()
            ];

            this.initController();

            expect(this.vm.otherProductNames).toEqual('Alpha (A1), Zeta (Z1)');
        });

        it('should expose no names when no other product shares the trade item', function() {
            expect(this.vm.otherProductNames).toEqual('');
        });

    });

    describe('goToOrderableList', function() {

        it('should call state go with correct params', function() {
            this.vm.goToOrderableList();

            expect(this.$state.go).toHaveBeenCalledWith(this.orderableListRelativePath, {}, {
                reload: true
            });
        });
    });

    describe('saveOrderable', function() {

        it('should save orderable', function() {
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.OrderableResource.prototype.update).toHaveBeenCalledWith(this.orderable);
        });

        it('should save the trade item before the orderable', function() {
            var test = this;
            this.orderableTradeItemService.saveTradeItem.andCallFake(function(orderable) {
                expect(test.OrderableResource.prototype.update).not.toHaveBeenCalled();
                orderable.identifiers.tradeItem = 'saved-trade-item-id';
                return test.$q.resolve(orderable);
            });
            this.vm.manufacturerId = this.inactive.id;
            this.vm.commodityTypeId = this.polio.id;

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.orderableTradeItemService.saveTradeItem).toHaveBeenCalledWith(this.vm.orderable, {
                manufacturerId: this.inactive.id,
                commodityTypeId: this.polio.id
            }, {
                tradeItem: this.tradeItem,
                commodityTypes: this.commodityTypes,
                canEdit: true
            });

            expect(this.OrderableResource.prototype.update.mostRecentCall.args[0].identifiers.tradeItem)
                .toEqual('saved-trade-item-id');
        });

        it('should not save the orderable when the trade item save fails', function() {
            this.orderableTradeItemService.saveTradeItem.andReturn(this.$q.reject());

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.OrderableResource.prototype.update).not.toHaveBeenCalled();
            expect(this.$state.go).not.toHaveBeenCalled();
        });

        it('should compare each save with the trade item the previous one saved', function() {
            var test = this,
                saved = new this.TradeItemDataBuilder().build(),
                baselines = [];
            this.orderableTradeItemService.saveTradeItem.andCallFake(function(orderable, selection, context) {
                baselines.push(context.tradeItem);
                context.tradeItem = saved;
                return test.$q.resolve(orderable);
            });
            this.OrderableResource.prototype.update.andReturn(this.$q.reject());

            this.vm.saveOrderable();
            this.$rootScope.$apply();
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(baselines).toEqual([this.tradeItem, saved]);
        });

        it('should keep the created trade item id for a second save', function() {
            var test = this,
                passedIds = [];
            this.tradeItem = undefined;
            this.orderable.identifiers = {};
            this.initController();
            this.orderableTradeItemService.saveTradeItem.andCallFake(function(orderable) {
                passedIds.push(orderable.identifiers.tradeItem);
                orderable.identifiers.tradeItem = orderable.identifiers.tradeItem || 'created-id';
                return test.$q.resolve(orderable);
            });
            this.OrderableResource.prototype.update.andReturn(this.$q.reject());

            this.vm.saveOrderable();
            this.$rootScope.$apply();
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(passedIds).toEqual([undefined, 'created-id']);
        });

        it('should redirect to the list view on success', function() {
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.$state.go).toHaveBeenCalledWith(this.orderableListRelativePath, {}, {
                reload: true
            });
        });

        it('should not redirect to the list view on failure', function() {
            this.OrderableResource.prototype.update.andReturn(this.$q.reject());

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.$state.go).not.toHaveBeenCalled();
        });

        it('should redirect to the edit screen if creating a new orderable', function() {
            var createdOrderable = new this.OrderableDataBuilder().build();

            this.OrderableResource.prototype.update.andReturn(this.$q.resolve(createdOrderable));
            this.orderable.id = undefined;
            this.vm.$onInit();

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.$state.go).toHaveBeenCalledWith('^.edit.general', {
                id: createdOrderable.id
            });
        });

    });
});