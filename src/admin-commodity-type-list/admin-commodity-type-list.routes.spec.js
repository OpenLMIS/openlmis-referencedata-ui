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

describe('openlmis.administration.commodityTypes state', function() {

    beforeEach(function() {
        module('admin-commodity-type-list');

        inject(function($injector) {
            this.$state = $injector.get('$state');
            this.$location = $injector.get('$location');
            this.$rootScope = $injector.get('$rootScope');
            this.$q = $injector.get('$q');
            this.$templateCache = $injector.get('$templateCache');
            this.CommodityTypeResource = $injector.get('CommodityTypeResource');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
            this.paginationService = $injector.get('paginationService');
        });

        this.page = {
            content: [
                new this.CommodityTypeDataBuilder().build(),
                new this.CommodityTypeDataBuilder().build()
            ],
            number: 1,
            size: 2,
            totalElements: 5
        };

        spyOn(this.CommodityTypeResource.prototype, 'query').andReturn(this.$q.resolve(this.page));

        this.$state.go('openlmis');
        this.$rootScope.$apply();

        this.goToUrl = function(url) {
            this.$location.url(url);
            this.$rootScope.$apply();
        };

        this.getResolvedValue = function(name) {
            return this.$state.$current.locals.globals[name];
        };
    });

    it('should be available under /administration/commodityTypes URL', function() {
        spyOn(this.$templateCache, 'get').andCallThrough();

        this.goToUrl('/administration/commodityTypes');

        expect(this.$state.current.name).toEqual('openlmis.administration.commodityTypes');
        expect(this.$templateCache.get).toHaveBeenCalledWith('admin-commodity-type-list/commodity-type-list.html');
    });

    it('should require the orderables manage right', function() {
        expect(this.$state.get('openlmis.administration.commodityTypes').accessRights).toEqual(['ORDERABLES_MANAGE']);
    });

    it('should show the first page sorted by name by default', function() {
        this.goToUrl('/administration/commodityTypes');

        expect(this.CommodityTypeResource.prototype.query).toHaveBeenCalledWith({
            page: 0,
            size: 10,
            sort: 'name'
        });

        expect(this.getResolvedValue('commodityTypes')).toEqual(this.page.content);
    });

    it('should pass the filters, the sort and the page to the server', function() {
        this.goToUrl('/administration/commodityTypes'
            + '?name=meas&classificationId=5120&page=1&size=2&sort=parent.name');

        expect(this.CommodityTypeResource.prototype.query).toHaveBeenCalledWith({
            name: 'meas',
            classificationId: '5120',
            page: '1',
            size: '2',
            sort: 'parent.name'
        });

        expect(this.paginationService.getPage()).toBe(1);
        expect(this.paginationService.getSize()).toBe(2);
        expect(this.paginationService.getTotalItems()).toBe(5);
        expect(this.paginationService.isExternalPagination()).toBe(true);
    });
});
