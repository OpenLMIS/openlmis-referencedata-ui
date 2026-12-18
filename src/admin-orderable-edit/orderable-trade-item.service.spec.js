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

describe('orderableTradeItemService', function() {

    beforeEach(function() {
        module('admin-orderable-edit');

        inject(function($injector) {
            this.$q = $injector.get('$q');
            this.$rootScope = $injector.get('$rootScope');
            this.orderableTradeItemService = $injector.get('orderableTradeItemService');
            this.tradeItemService = $injector.get('tradeItemService');
            this.TradeItemResource = $injector.get('TradeItemResource');
            this.OrderableDataBuilder = $injector.get('OrderableDataBuilder');
            this.TradeItemDataBuilder = $injector.get('TradeItemDataBuilder');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
            this.OrderableResource = $injector.get('OrderableResource');
            this.PageDataBuilder = $injector.get('PageDataBuilder');
        });

        this.acme = new this.ManufacturerDataBuilder().withName('Acme')
            .build();
        this.boc = new this.ManufacturerDataBuilder().withName('BOC Sciences')
            .build();
        this.inactive = new this.ManufacturerDataBuilder().withName('Closed Ltd')
            .withActive(false)
            .build();

        this.bcg = new this.CommodityTypeDataBuilder().withName('BCG')
            .withClassification('UNSPSC', '51201647')
            .build();
        this.polio = new this.CommodityTypeDataBuilder().withName('Polio')
            .withClassification('UNSPSC', '51201616')
            .build();
        this.gs1Type = new this.CommodityTypeDataBuilder().withName('GS1 type')
            .withClassification('GS1', '10000001')
            .build();
        this.commodityTypes = [this.bcg, this.polio, this.gs1Type];

        this.tradeItem = new this.TradeItemDataBuilder()
            .withId('trade-item-id')
            .withGtin('05890123456786')
            .withManufacturer(this.acme)
            .withClassifications([{
                classificationSystem: 'UNSPSC',
                classificationId: '51201647'
            }, {
                classificationSystem: 'OTHER',
                classificationId: 'X1'
            }])
            .build();

        this.orderable = new this.OrderableDataBuilder()
            .withIdentifiers({
                tradeItem: 'trade-item-id'
            })
            .buildJson();
        this.plainOrderable = new this.OrderableDataBuilder()
            .withIdentifiers({
                other: 'kept'
            })
            .buildJson();
        this.genericOrderable = new this.OrderableDataBuilder()
            .withIdentifiers({
                commodityType: this.bcg.id
            })
            .buildJson();

        this.context = {
            tradeItem: angular.copy(this.tradeItem),
            commodityTypes: this.commodityTypes,
            canEdit: true
        };

        var test = this;
        this.getByIdSpy = spyOn(this.tradeItemService, 'getById').andCallFake(function() {
            return test.$q.resolve(angular.copy(test.tradeItem));
        });
        this.updateSpy = spyOn(this.TradeItemResource.prototype, 'update').andCallFake(function(tradeItem) {
            return test.$q.resolve(angular.extend({
                id: 'created-id'
            }, tradeItem));
        });

        this.save = function(orderable, selection, context) {
            var result;
            this.orderableTradeItemService.saveTradeItem(orderable, selection, context || this.context)
                .then(function(saved) {
                    result = saved;
                });
            this.$rootScope.$apply();
            return result;
        };

        this.sentBody = function() {
            return this.updateSpy.mostRecentCall.args[0];
        };
    });

    describe('saveTradeItem', function() {

        it('should send nothing for a generic product', function() {
            var result = this.save(this.genericOrderable, {
                manufacturerId: this.boc.id
            });

            expect(this.updateSpy).not.toHaveBeenCalled();
            expect(this.getByIdSpy).not.toHaveBeenCalled();
            expect(result).toBe(this.genericOrderable);
        });

        it('should send nothing for a generic product that also has a trade item', function() {
            this.genericOrderable.identifiers.tradeItem = 'trade-item-id';

            this.save(this.genericOrderable, {
                manufacturerId: this.boc.id
            });

            expect(this.updateSpy).not.toHaveBeenCalled();
        });

        it('should send nothing without ORDERABLES_MANAGE', function() {
            this.context.canEdit = false;

            this.save(this.orderable, {
                manufacturerId: this.boc.id,
                commodityTypeId: this.polio.id
            });

            expect(this.updateSpy).not.toHaveBeenCalled();
            expect(this.getByIdSpy).not.toHaveBeenCalled();
        });

        it('should send nothing for a product without a trade item when nothing is selected', function() {
            this.context.tradeItem = undefined;

            var result = this.save(this.plainOrderable, {});

            expect(this.updateSpy).not.toHaveBeenCalled();
            expect(result.identifiers).toEqual({
                other: 'kept'
            });
        });

        it('should send nothing when the selection matches the loaded trade item', function() {
            this.tradeItem = new this.TradeItemDataBuilder()
                .withId('trade-item-id')
                .withManufacturer(this.inactive)
                .withClassifications([{
                    classificationSystem: 'UNSPSC',
                    classificationId: '51201647'
                }])
                .build();
            this.context.tradeItem = angular.copy(this.tradeItem);

            this.save(this.orderable, {
                manufacturerId: this.inactive.id,
                commodityTypeId: this.bcg.id
            });

            expect(this.updateSpy).not.toHaveBeenCalled();
            expect(this.getByIdSpy).not.toHaveBeenCalled();
        });

        it('should create a trade item with the selected manufacturer and generic product', function() {
            this.context.tradeItem = undefined;

            var result = this.save(this.plainOrderable, {
                manufacturerId: this.boc.id,
                commodityTypeId: this.bcg.id
            });

            expect(this.sentBody()).toEqual({
                manufacturer: {
                    id: this.boc.id
                },
                classifications: [{
                    classificationSystem: 'UNSPSC',
                    classificationId: '51201647'
                }]
            });

            expect(result.identifiers).toEqual({
                other: 'kept',
                tradeItem: 'created-id'
            });
        });

        it('should create a trade item with only a manufacturer', function() {
            this.context.tradeItem = undefined;

            this.save(this.plainOrderable, {
                manufacturerId: this.boc.id
            });

            expect(this.sentBody()).toEqual({
                manufacturer: {
                    id: this.boc.id
                },
                classifications: []
            });
        });

        it('should create identifiers on a product that has none', function() {
            this.context.tradeItem = undefined;
            this.plainOrderable.identifiers = undefined;

            var result = this.save(this.plainOrderable, {
                manufacturerId: this.boc.id
            });

            expect(result.identifiers).toEqual({
                tradeItem: 'created-id'
            });
        });

        it('should reload the trade item and keep its gtin and other classifications when the manufacturer changes',
            function() {
                this.tradeItem.gtin = '00000000000017';

                this.save(this.orderable, {
                    manufacturerId: this.boc.id,
                    commodityTypeId: this.bcg.id
                });

                expect(this.getByIdSpy).toHaveBeenCalledWith('trade-item-id');
                expect(this.sentBody().id).toEqual('trade-item-id');
                expect(this.sentBody().gtin).toEqual('00000000000017');
                expect(this.sentBody().manufacturer).toEqual({
                    id: this.boc.id
                });

                expect(this.sentBody().classifications).toEqual([{
                    classificationSystem: 'UNSPSC',
                    classificationId: '51201647'
                }, {
                    classificationSystem: 'OTHER',
                    classificationId: 'X1'
                }]);
            });

        it('should keep a manufacturer changed since the form loaded when only the generic product changes',
            function() {
                this.tradeItem.manufacturer = {
                    id: this.boc.id,
                    code: this.boc.code,
                    name: this.boc.name
                };

                this.save(this.orderable, {
                    manufacturerId: this.acme.id,
                    commodityTypeId: this.polio.id
                });

                expect(this.sentBody().manufacturer).toEqual({
                    id: this.boc.id
                });

                expect(this.sentBody().classifications).toEqual([{
                    classificationSystem: 'UNSPSC',
                    classificationId: '51201616'
                }, {
                    classificationSystem: 'OTHER',
                    classificationId: 'X1'
                }]);
            });

        it('should keep a generic product changed since the form loaded when only the manufacturer changes',
            function() {
                this.tradeItem.classifications[0].classificationId = '51201616';

                this.save(this.orderable, {
                    manufacturerId: this.boc.id,
                    commodityTypeId: this.bcg.id
                });

                expect(this.sentBody().manufacturer).toEqual({
                    id: this.boc.id
                });

                expect(this.sentBody().classifications).toEqual([{
                    classificationSystem: 'UNSPSC',
                    classificationId: '51201616'
                }, {
                    classificationSystem: 'OTHER',
                    classificationId: 'X1'
                }]);
            });

        it('should send manufacturer null when it was removed since the form loaded and is left as loaded',
            function() {
                delete this.tradeItem.manufacturer;
                delete this.tradeItem.manufacturerOfTradeItem;

                this.save(this.orderable, {
                    manufacturerId: this.acme.id,
                    commodityTypeId: this.polio.id
                });

                expect(this.sentBody().hasOwnProperty('manufacturer')).toBe(true);
                expect(this.sentBody().manufacturer).toBeNull();
            });

        it('should send manufacturer null when the manufacturer is cleared', function() {
            this.save(this.orderable, {
                commodityTypeId: this.bcg.id
            });

            expect(this.sentBody().hasOwnProperty('manufacturer')).toBe(true);
            expect(this.sentBody().manufacturer).toBeNull();
        });

        it('should replace the classification of the same system when the generic product changes', function() {
            this.save(this.orderable, {
                manufacturerId: this.acme.id,
                commodityTypeId: this.polio.id
            });

            expect(this.sentBody().classifications).toEqual([{
                classificationSystem: 'UNSPSC',
                classificationId: '51201616'
            }, {
                classificationSystem: 'OTHER',
                classificationId: 'X1'
            }]);
        });

        it('should drop the previous generic product\'s system when one from another system is chosen', function() {
            this.save(this.orderable, {
                manufacturerId: this.acme.id,
                commodityTypeId: this.gs1Type.id
            });

            expect(this.sentBody().classifications).toEqual([{
                classificationSystem: 'OTHER',
                classificationId: 'X1'
            }, {
                classificationSystem: 'GS1',
                classificationId: '10000001'
            }]);
        });

        it('should send classifications [] (not null) when the only generic product is cleared', function() {
            this.tradeItem.classifications = [{
                classificationSystem: 'UNSPSC',
                classificationId: '51201647'
            }];
            this.context.tradeItem = angular.copy(this.tradeItem);

            this.save(this.orderable, {
                manufacturerId: this.acme.id
            });

            expect(this.sentBody().classifications).toEqual([]);
        });

        it('should update the created trade item on a second save', function() {
            var test = this;
            this.context.tradeItem = undefined;
            this.getByIdSpy.andCallFake(function(id) {
                return test.$q.resolve(new test.TradeItemDataBuilder()
                    .withId(id)
                    .build());
            });
            this.updateSpy.andCallFake(function(tradeItem) {
                return test.$q.resolve(angular.extend({}, tradeItem, {
                    id: tradeItem.id || 'created-id'
                }));
            });

            this.save(this.plainOrderable, {
                manufacturerId: this.boc.id
            });
            this.save(this.plainOrderable, {
                manufacturerId: this.acme.id
            });

            expect(this.getByIdSpy).toHaveBeenCalledWith('created-id');
            expect(this.updateSpy.callCount).toBe(2);
            expect(this.updateSpy.calls[0].args[0].id).toBeUndefined();
            expect(this.updateSpy.calls[1].args[0].id).toEqual('created-id');
        });

        it('should send nothing on a second save of what the first one saved', function() {
            var selection = {
                manufacturerId: this.boc.id,
                commodityTypeId: this.bcg.id
            };

            this.save(this.orderable, selection);
            this.save(this.orderable, selection);

            expect(this.updateSpy.callCount).toBe(1);
        });

        it('should compare the next save with the selection the previous one saved', function() {
            this.save(this.orderable, {
                manufacturerId: this.boc.id,
                commodityTypeId: this.bcg.id
            });
            this.tradeItem.manufacturer = {
                id: this.boc.id,
                code: this.boc.code,
                name: this.boc.name
            };

            this.save(this.orderable, {
                manufacturerId: this.acme.id,
                commodityTypeId: this.bcg.id
            });

            expect(this.updateSpy.callCount).toBe(2);
            expect(this.updateSpy.calls[1].args[0].manufacturer).toEqual({
                id: this.acme.id
            });
        });

        it('should send nothing when a save is retried after keeping a change made meanwhile', function() {
            var selection = {
                manufacturerId: this.acme.id,
                commodityTypeId: this.polio.id
            };
            this.tradeItem.manufacturer = {
                id: this.boc.id,
                code: this.boc.code,
                name: this.boc.name
            };

            this.save(this.orderable, selection);
            this.tradeItem.classifications[0].classificationId = '51201616';
            this.save(this.orderable, selection);

            expect(this.updateSpy.callCount).toBe(1);
        });

        it('should keep a change made meanwhile when a retried save changes the other field again', function() {
            this.tradeItem.manufacturer = {
                id: this.boc.id,
                code: this.boc.code,
                name: this.boc.name
            };

            this.save(this.orderable, {
                manufacturerId: this.acme.id,
                commodityTypeId: this.polio.id
            });
            this.tradeItem.classifications[0].classificationId = '51201616';
            this.save(this.orderable, {
                manufacturerId: this.acme.id,
                commodityTypeId: this.bcg.id
            });

            expect(this.updateSpy.callCount).toBe(2);
            expect(this.updateSpy.calls[1].args[0].manufacturer).toEqual({
                id: this.boc.id
            });
        });

        it('should not clear another system when a cleared generic product is saved again', function() {
            var selection = {
                manufacturerId: this.acme.id
            };
            this.tradeItem.classifications = [{
                classificationSystem: 'UNSPSC',
                classificationId: '51201647'
            }, {
                classificationSystem: 'GS1',
                classificationId: '10000001'
            }];
            this.context.tradeItem = angular.copy(this.tradeItem);

            this.save(this.orderable, selection);
            this.tradeItem.classifications = this.sentBody().classifications;
            this.save(this.orderable, selection);

            expect(this.updateSpy.callCount).toBe(1);
            expect(this.tradeItem.classifications).toEqual([{
                classificationSystem: 'GS1',
                classificationId: '10000001'
            }]);
        });

        it('should send nothing when a created trade item is saved again unchanged', function() {
            var selection = {
                manufacturerId: this.boc.id
            };
            this.context.tradeItem = undefined;

            this.save(this.plainOrderable, selection);
            this.save(this.plainOrderable, selection);

            expect(this.updateSpy.callCount).toBe(1);
        });

        it('should create a new trade item when identifiers.tradeItem finds none', function() {
            this.context.tradeItem = undefined;
            this.getByIdSpy.andReturn(this.$q.resolve(undefined));

            var result = this.save(this.orderable, {
                manufacturerId: this.boc.id
            });

            expect(this.sentBody().id).toBeUndefined();
            expect(result.identifiers.tradeItem).toEqual('created-id');
        });

        it('should send nothing when identifiers.tradeItem finds none and nothing is selected', function() {
            this.context.tradeItem = undefined;
            this.getByIdSpy.andReturn(this.$q.resolve(undefined));

            var result = this.save(this.orderable, {});

            expect(this.updateSpy).not.toHaveBeenCalled();
            expect(result.identifiers.tradeItem).toEqual('trade-item-id');
        });

        it('should reject when the trade item PUT fails', function() {
            var rejected;
            this.updateSpy.andReturn(this.$q.reject());

            this.orderableTradeItemService.saveTradeItem(this.orderable, {
                manufacturerId: this.boc.id
            }, this.context)
                .catch(function() {
                    rejected = true;
                });
            this.$rootScope.$apply();

            expect(rejected).toBe(true);
        });

        it('should send the same selection again when the trade item PUT failed', function() {
            var selection = {
                manufacturerId: this.boc.id,
                commodityTypeId: this.bcg.id
            };
            this.updateSpy.andReturn(this.$q.reject());

            this.save(this.orderable, selection);
            this.save(this.orderable, selection);

            expect(this.updateSpy.callCount).toBe(2);
        });
    });

    describe('isGenericProduct', function() {

        it('should be true for a product with a commodity type', function() {
            expect(this.orderableTradeItemService.isGenericProduct(this.genericOrderable)).toBe(true);
        });

        it('should be false for a product without identifiers', function() {
            this.plainOrderable.identifiers = undefined;

            expect(this.orderableTradeItemService.isGenericProduct(this.plainOrderable)).toBe(false);
        });
    });

    describe('getTradeItem', function() {

        it('should load the trade item of the product', function() {
            var result;

            this.orderableTradeItemService.getTradeItem(this.orderable)
                .then(function(tradeItem) {
                    result = tradeItem;
                });
            this.$rootScope.$apply();

            expect(this.getByIdSpy).toHaveBeenCalledWith('trade-item-id');
            expect(result.id).toEqual('trade-item-id');
        });

        it('should resolve undefined without loading for a product without a trade item', function() {
            var result = 'untouched';

            this.orderableTradeItemService.getTradeItem(this.plainOrderable)
                .then(function(tradeItem) {
                    result = tradeItem;
                });
            this.$rootScope.$apply();

            expect(this.getByIdSpy).not.toHaveBeenCalled();
            expect(result).toBeUndefined();
        });
    });

    describe('getManufacturerOptions', function() {

        it('should list active manufacturers and the current inactive one, by name', function() {
            var other = new this.ManufacturerDataBuilder().withName('Another inactive')
                .withActive(false)
                .build();

            var options = this.orderableTradeItemService.getManufacturerOptions(
                [this.boc, this.inactive, other, this.acme], this.inactive.id
            );

            expect(options).toEqual([this.acme, this.boc, this.inactive]);
        });

        it('should list only active manufacturers without a current one', function() {
            var options = this.orderableTradeItemService.getManufacturerOptions(
                [this.boc, this.inactive, this.acme], undefined
            );

            expect(options).toEqual([this.acme, this.boc]);
        });
    });

    describe('getCurrentCommodityType', function() {

        it('should match by classification system and id', function() {
            expect(this.orderableTradeItemService.getCurrentCommodityType(this.tradeItem, this.commodityTypes))
                .toBe(this.bcg);
        });

        it('should return undefined when no classification matches', function() {
            this.tradeItem.classifications = [{
                classificationSystem: 'UNSPSC',
                classificationId: '99999999'
            }];

            expect(this.orderableTradeItemService.getCurrentCommodityType(this.tradeItem, this.commodityTypes))
                .toBeUndefined();
        });

        it('should return undefined without a trade item', function() {
            expect(this.orderableTradeItemService.getCurrentCommodityType(undefined, this.commodityTypes))
                .toBeUndefined();
        });
    });

    describe('getGenericProducts', function() {

        beforeEach(function() {
            this.bcgGeneric = new this.OrderableDataBuilder().withIdentifiers({
                commodityType: this.bcg.id
            })
                .withVersionNumber(2)
                .buildJson();
            this.bcgGenericOldVersion = angular.copy(this.bcgGeneric);
            this.bcgGenericOldVersion.meta.versionNumber = 1;
            this.brand = new this.OrderableDataBuilder().withIdentifiers({
                tradeItem: 'trade-item-id'
            })
                .buildJson();
            this.unknownGeneric = new this.OrderableDataBuilder().withIdentifiers({
                commodityType: 'unknown-commodity-type-id'
            })
                .buildJson();

            spyOn(this.OrderableResource.prototype, 'query').andReturn(this.$q.resolve(
                new this.PageDataBuilder()
                    .withContent([this.bcgGenericOldVersion, this.brand, this.bcgGeneric, this.unknownGeneric])
                    .build()
            ));
        });

        it('should query the products of the commodity types', function() {
            this.orderableTradeItemService.getGenericProducts(this.commodityTypes);

            expect(this.OrderableResource.prototype.query).toHaveBeenCalledWith({
                commodityTypeId: [this.bcg.id, this.polio.id, this.gs1Type.id]
            });
        });

        it('should map the latest generic product version by commodity type, ignoring other products', function() {
            var result;

            this.orderableTradeItemService.getGenericProducts(this.commodityTypes)
                .then(function(genericProducts) {
                    result = genericProducts;
                });
            this.$rootScope.$apply();

            var expected = {};
            expected[this.bcg.id] = this.bcgGeneric;

            expect(result).toEqual(expected);
        });

        it('should not query without commodity types', function() {
            var result;

            this.orderableTradeItemService.getGenericProducts([])
                .then(function(genericProducts) {
                    result = genericProducts;
                });
            this.$rootScope.$apply();

            expect(result).toEqual({});
            expect(this.OrderableResource.prototype.query).not.toHaveBeenCalled();
        });
    });

    describe('commodity type options', function() {

        beforeEach(function() {
            this.genericProducts = {};
            this.genericProducts[this.polio.id] = {
                id: 'polio-generic-id'
            };
        });

        it('should offer the commodity types without a generic product for a new generic product', function() {
            expect(this.orderableTradeItemService.getGenericCommodityTypeOptions(this.commodityTypes,
                this.genericProducts)).toEqual([this.bcg, this.gs1Type]);
        });

        it('should offer the commodity types with a generic product and the current one for a brand product',
            function() {
                expect(this.orderableTradeItemService.getBrandCommodityTypeOptions(this.commodityTypes,
                    this.genericProducts, undefined)).toEqual([this.polio]);

                expect(this.orderableTradeItemService.getBrandCommodityTypeOptions(this.commodityTypes,
                    this.genericProducts, this.gs1Type.id)).toEqual([this.gs1Type, this.polio]);
            });
    });

    describe('isDispensingUnitDifferent', function() {

        it('should compare dispensing units ignoring case', function() {
            expect(this.orderableTradeItemService.isDispensingUnitDifferent('Vial', 'Tablet')).toBe(true);
            expect(this.orderableTradeItemService.isDispensingUnitDifferent('Vial', 'vial')).toBe(false);
        });

        it('should not report a difference when a dispensing unit is missing', function() {
            expect(this.orderableTradeItemService.isDispensingUnitDifferent(undefined, 'Vial')).toBe(false);
            expect(this.orderableTradeItemService.isDispensingUnitDifferent('Vial', '')).toBe(false);
        });
    });
});
