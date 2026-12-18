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

describe('openlmis.administration.orderables.add state', function() {

    'use strict';

    beforeEach(function() {
        module('admin-orderable-add');

        inject(function($injector) {
            this.$q = $injector.get('$q');
            this.$state = $injector.get('$state');
            this.$location = $injector.get('$location');
            this.$rootScope = $injector.get('$rootScope');
            this.paginationService = $injector.get('paginationService');
            this.ProgramResource = $injector.get('ProgramResource');
            this.ManufacturerResource = $injector.get('ManufacturerResource');
            this.CommodityTypeResource = $injector.get('CommodityTypeResource');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
            this.PageDataBuilder = $injector.get('PageDataBuilder');
            this.AuthUserDataBuilder = $injector.get('AuthUserDataBuilder');
            this.permissionService = $injector.get('permissionService');
            this.authorizationService = $injector.get('authorizationService');
            this.ADMINISTRATION_RIGHTS = $injector.get('ADMINISTRATION_RIGHTS');
            this.orderableTradeItemService = $injector.get('orderableTradeItemService');
        });

        this.user = new this.AuthUserDataBuilder().build();

        this.manufacturers = [new this.ManufacturerDataBuilder().build()];
        this.commodityTypes = [new this.CommodityTypeDataBuilder().build()];
        this.genericProducts = {};
        this.genericProducts[this.commodityTypes[0].id] = {
            id: 'generic-product-id'
        };

        spyOn(this.paginationService, 'registerUrl').andReturn(this.$q.resolve());
        spyOn(this.ProgramResource.prototype, 'query').andReturn(this.$q.resolve([]));
        spyOn(this.authorizationService, 'getUser').andReturn(this.user);
        spyOn(this.permissionService, 'hasPermissionWithAnyProgramAndAnyFacility').andReturn(this.$q.resolve());
        spyOn(this.orderableTradeItemService, 'getGenericProducts').andReturn(this.$q.resolve(this.genericProducts));
        spyOn(this.ManufacturerResource.prototype, 'getAll').andReturn(this.$q.resolve(this.manufacturers));
        spyOn(this.CommodityTypeResource.prototype, 'query').andReturn(this.$q.resolve(
            new this.PageDataBuilder()
                .withContent(this.commodityTypes)
                .build()
        ));

        this.goToAdd = function() {
            this.$location.url('/administration/orderables/add');
            this.$rootScope.$apply();
        };

        this.getResolvedValue = function(name) {
            return this.$state.$current.locals.globals[name];
        };
    });

    it('should be available under \'administration/orderables/add\'', function() {
        this.goToAdd();

        expect(this.$state.current.name).toEqual('openlmis.administration.orderables.add');
    });

    it('should resolve no trade item and the select options', function() {
        this.goToAdd();

        expect(this.getResolvedValue('tradeItem')).toBeUndefined();
        expect(this.getResolvedValue('otherProducts')).toBeUndefined();
        expect(this.getResolvedValue('manufacturers')).toEqual(this.manufacturers);
        expect(this.getResolvedValue('commodityTypes')).toEqual(this.commodityTypes);
        expect(this.getResolvedValue('genericProducts')).toEqual(this.genericProducts);
        expect(this.orderableTradeItemService.getGenericProducts).toHaveBeenCalledWith(this.commodityTypes);
    });

    it('should resolve canEditTradeItem as true with ORDERABLES_MANAGE', function() {
        this.goToAdd();

        expect(this.getResolvedValue('canEditTradeItem')).toBe(true);
        expect(this.permissionService.hasPermissionWithAnyProgramAndAnyFacility).toHaveBeenCalledWith(
            this.user.user_id, {
                right: this.ADMINISTRATION_RIGHTS.ORDERABLES_MANAGE
            }
        );
    });

    it('should resolve canEditTradeItem as false without ORDERABLES_MANAGE', function() {
        this.permissionService.hasPermissionWithAnyProgramAndAnyFacility.andReturn(this.$q.reject());

        this.goToAdd();

        expect(this.getResolvedValue('canEditTradeItem')).toBe(false);
    });

});
