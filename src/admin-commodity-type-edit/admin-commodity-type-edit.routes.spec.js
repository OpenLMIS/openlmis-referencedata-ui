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

describe('openlmis.administration.commodityTypes.edit state', function() {

    beforeEach(function() {
        module('openlmis-modal-state', function($provide) {
            $provide.provider('modalState', function($stateProvider) {
                return $stateProvider;
            });
        });
        module('admin-commodity-type-edit');

        inject(function($injector) {
            this.$state = $injector.get('$state');
            this.$q = $injector.get('$q');
            this.$rootScope = $injector.get('$rootScope');
            this.CommodityTypeResource = $injector.get('CommodityTypeResource');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
        });

        this.state = this.$state.get('openlmis.administration.commodityTypes.edit');
        this.commodityType = new this.CommodityTypeDataBuilder().build();

        spyOn(this.$state, 'go');
        spyOn(this.CommodityTypeResource.prototype, 'get').andReturn(this.$q.resolve(this.commodityType));
        spyOn(this.CommodityTypeResource.prototype, 'getTradeItemIds');

        this.settle = function(value) {
            var result = {};
            this.$q.when(value).then(function(resolved) {
                result.resolved = resolved;
            }, function() {
                result.rejected = true;
            });
            this.$rootScope.$apply();
            return result;
        };

        this.resolveCommodityType = function(id) {
            return this.settle(this.state.resolve.commodityType(this.$q, this.$state, {
                id: id,
                name: 'bc',
                page: '1'
            }, this.CommodityTypeResource));
        };

        this.resolveHasTradeItems = function(commodityType) {
            return this.settle(this.state.resolve.hasTradeItems(commodityType, this.CommodityTypeResource));
        };
    });

    it('should open on /edit/:id with the orderables manage right', function() {
        expect(this.state.url).toEqual('/edit/:id');
        expect(this.state.accessRights).toEqual(['ORDERABLES_MANAGE']);
    });

    it('should resolve no commodity type when adding', function() {
        expect(this.resolveCommodityType(undefined)).toEqual({
            resolved: undefined
        });

        expect(this.CommodityTypeResource.prototype.get).not.toHaveBeenCalled();
    });

    it('should resolve the commodity type when editing', function() {
        expect(this.resolveCommodityType(this.commodityType.id).resolved).toEqual(this.commodityType);
        expect(this.CommodityTypeResource.prototype.get).toHaveBeenCalledWith(this.commodityType.id);
    });

    it('should go to the list it was opened from when the commodity type cannot be loaded', function() {
        this.CommodityTypeResource.prototype.get.andReturn(this.$q.reject());

        expect(this.resolveCommodityType('unknown').rejected).toBe(true);
        expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.commodityTypes', {
            name: 'bc',
            page: '1'
        }, {
            reload: 'openlmis.administration.commodityTypes'
        });
    });

    it('should not ask for trade items when adding', function() {
        expect(this.resolveHasTradeItems(undefined).resolved).toBe(false);
        expect(this.CommodityTypeResource.prototype.getTradeItemIds).not.toHaveBeenCalled();
    });

    it('should resolve whether trade items use the commodity type', function() {
        this.CommodityTypeResource.prototype.getTradeItemIds.andReturn(this.$q.resolve(['trade-item-id']));

        expect(this.resolveHasTradeItems(this.commodityType).resolved).toBe(true);
        expect(this.CommodityTypeResource.prototype.getTradeItemIds).toHaveBeenCalledWith(this.commodityType.id);

        this.CommodityTypeResource.prototype.getTradeItemIds.andReturn(this.$q.resolve([]));

        expect(this.resolveHasTradeItems(this.commodityType).resolved).toBe(false);
    });
});
