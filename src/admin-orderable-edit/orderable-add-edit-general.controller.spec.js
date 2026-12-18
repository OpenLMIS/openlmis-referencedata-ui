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
        this.measles = new this.CommodityTypeDataBuilder().withName('Measles')
            .withClassification('UNSPSC', '51201625')
            .build();
        this.commodityTypes = [this.polio, this.bcg, this.measles];
        this.polioGeneric = new this.OrderableDataBuilder().buildJson();
        this.polioGeneric.dispensable = {
            dispensingUnit: 'Vial'
        };
        this.bcgGeneric = new this.OrderableDataBuilder().buildJson();
        this.bcgGeneric.dispensable = {
            dispensingUnit: 'Ampoule'
        };
        this.genericProducts = {};
        this.genericProducts[this.polio.id] = this.polioGeneric;
        this.genericProducts[this.bcg.id] = this.bcgGeneric;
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
                genericProducts: this.genericProducts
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

        it('should list only commodity types with a generic product for a brand product', function() {
            expect(this.vm.commodityTypes).not.toContain(this.measles);
        });

        it('should keep the current commodity type in the brand options without a generic product', function() {
            this.tradeItem.classifications = [{
                classificationSystem: 'UNSPSC',
                classificationId: '51201625'
            }];

            this.initController();

            expect(this.vm.commodityTypeId).toEqual(this.measles.id);
            expect(this.vm.commodityTypes).toEqual([this.bcg, this.measles, this.polio]);
        });

        it('should offer only commodity types without a generic product for a new generic product', function() {
            expect(this.vm.genericCommodityTypes).toEqual([this.measles]);
        });

        it('should expose isNew', function() {
            expect(this.vm.isNew).toBe(false);

            this.orderable.id = undefined;
            this.initController();

            expect(this.vm.isNew).toBe(true);
        });

        it('should expose the linked commodity type of a generic product', function() {
            expect(this.vm.linkedCommodityType).toBeUndefined();

            this.orderable.identifiers = {
                commodityType: this.measles.id
            };
            this.initController();

            expect(this.vm.linkedCommodityType).toEqual(this.measles);
        });

        it('should expose canEditTradeItem from the resolve', function() {
            expect(this.vm.canEditTradeItem).toBe(true);

            this.canEditTradeItem = false;
            this.initController();

            expect(this.vm.canEditTradeItem).toBe(false);
        });

    });

    describe('onGenericProductChange', function() {

        it('should fill in an empty dispensing unit from the generic product', function() {
            this.vm.orderable.dispensable = undefined;
            this.vm.commodityTypeId = this.polio.id;

            this.vm.onGenericProductChange();

            expect(this.vm.orderable.dispensable.dispensingUnit).toEqual('Vial');
        });

        it('should keep a dispensing unit already entered', function() {
            this.vm.orderable.dispensable = {
                dispensingUnit: 'Tablet'
            };
            this.vm.commodityTypeId = this.polio.id;

            this.vm.onGenericProductChange();

            expect(this.vm.orderable.dispensable.dispensingUnit).toEqual('Tablet');
        });

        it('should not change the dispensing unit without a generic product', function() {
            this.vm.orderable.dispensable = undefined;
            this.vm.commodityTypeId = this.measles.id;

            this.vm.onGenericProductChange();

            expect(this.vm.orderable.dispensable).toBeUndefined();
        });
    });

    describe('getDifferentGenericDispensingUnit', function() {

        beforeEach(function() {
            this.vm.commodityTypeId = this.polio.id;
        });

        it('should return the generic product\'s dispensing unit when it differs', function() {
            this.vm.orderable.dispensable = {
                dispensingUnit: 'Tablet'
            };

            expect(this.vm.getDifferentGenericDispensingUnit()).toEqual('Vial');
        });

        it('should ignore case as the server does', function() {
            this.vm.orderable.dispensable = {
                dispensingUnit: 'vial'
            };

            expect(this.vm.getDifferentGenericDispensingUnit()).toBeUndefined();
        });

        it('should return undefined without a dispensing unit or a generic product', function() {
            this.vm.orderable.dispensable = {};

            expect(this.vm.getDifferentGenericDispensingUnit()).toBeUndefined();

            this.vm.orderable.dispensable.dispensingUnit = 'Tablet';
            this.vm.commodityTypeId = this.measles.id;

            expect(this.vm.getDifferentGenericDispensingUnit()).toBeUndefined();
        });

        it('should return undefined for a generic product', function() {
            this.vm.orderable.dispensable = {
                dispensingUnit: 'Tablet'
            };
            this.vm.isGenericProduct = true;

            expect(this.vm.getDifferentGenericDispensingUnit()).toBeUndefined();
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

        it('should pass the same trade item context to every save', function() {
            this.OrderableResource.prototype.update.andReturn(this.$q.reject());

            this.vm.saveOrderable();
            this.$rootScope.$apply();
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.orderableTradeItemService.saveTradeItem.calls[1].args[2])
                .toBe(this.orderableTradeItemService.saveTradeItem.calls[0].args[2]);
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

        it('should link a new generic product to the selected commodity type', function() {
            this.orderable.id = undefined;
            this.orderable.identifiers = {};
            this.tradeItem = undefined;
            this.initController();
            this.vm.isGenericProduct = true;
            this.vm.genericCommodityTypeId = this.measles.id;

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.OrderableResource.prototype.update.mostRecentCall.args[0].identifiers).toEqual({
                commodityType: this.measles.id
            });
        });

        it('should not link a new brand product to a commodity type chosen before', function() {
            this.orderable.id = undefined;
            this.orderable.identifiers = {};
            this.tradeItem = undefined;
            this.initController();
            this.OrderableResource.prototype.update.andReturn(this.$q.reject());
            this.vm.isGenericProduct = true;
            this.vm.genericCommodityTypeId = this.measles.id;
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            this.vm.isGenericProduct = false;
            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.OrderableResource.prototype.update.mostRecentCall.args[0].identifiers.commodityType)
                .toBeUndefined();
        });

        it('should keep the identifiers of an existing generic product', function() {
            this.orderable.identifiers = {
                commodityType: this.bcg.id
            };
            this.initController();

            this.vm.saveOrderable();
            this.$rootScope.$apply();

            expect(this.OrderableResource.prototype.update.mostRecentCall.args[0].identifiers).toEqual({
                commodityType: this.bcg.id
            });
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