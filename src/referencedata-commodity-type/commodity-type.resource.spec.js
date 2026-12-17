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

describe('CommodityTypeResource', function() {

    beforeEach(function() {
        module('referencedata-commodity-type');

        inject(function($injector) {
            this.$rootScope = $injector.get('$rootScope');
            this.$httpBackend = $injector.get('$httpBackend');
            this.CommodityTypeResource = $injector.get('CommodityTypeResource');
            this.openlmisUrlFactory = $injector.get('openlmisUrlFactory');
        });

        this.page = {
            content: [{
                id: 'commodity-type-id',
                name: 'BCG',
                classificationSystem: 'UNSPSC',
                classificationId: '51201647'
            }],
            totalElements: 1
        };
    });

    it('should query /api/commodityTypes and resolve the page', function() {
        this.$httpBackend
            .expectGET(this.openlmisUrlFactory('/api/commodityTypes'))
            .respond(200, this.page);

        var result;
        new this.CommodityTypeResource().query()
            .then(function(page) {
                result = page;
            });
        this.$httpBackend.flush();

        expect(result.content.length).toBe(1);
        expect(result.content[0].name).toEqual('BCG');
    });

    it('should create with PUT /api/commodityTypes', function() {
        var commodityType = {
            name: 'BCG',
            classificationSystem: 'UNSPSC',
            classificationId: '51201647'
        };
        this.$httpBackend
            .expectPUT(this.openlmisUrlFactory('/api/commodityTypes'), commodityType)
            .respond(200, this.page.content[0]);

        var result;
        new this.CommodityTypeResource().create(commodityType)
            .then(function(response) {
                result = response;
            });
        this.$httpBackend.flush();

        expect(result.id).toEqual('commodity-type-id');
    });

    it('should update with PUT /api/commodityTypes, without the id in the URL', function() {
        this.$httpBackend
            .expectPUT(this.openlmisUrlFactory('/api/commodityTypes'), this.page.content[0])
            .respond(200, this.page.content[0]);

        var result;
        new this.CommodityTypeResource().update(this.page.content[0])
            .then(function(response) {
                result = response;
            });
        this.$httpBackend.flush();

        expect(result.id).toEqual('commodity-type-id');
    });

    it('should reject a save without a commodity type', function() {
        var rejected = false;
        new this.CommodityTypeResource().update(undefined)
            .catch(function() {
                rejected = true;
            });
        this.$rootScope.$apply();

        expect(rejected).toBe(true);
    });

    it('should get the trade item IDs', function() {
        this.$httpBackend
            .expectGET(this.openlmisUrlFactory('/api/commodityTypes/commodity-type-id/tradeItems'))
            .respond(200, ['trade-item-1', 'trade-item-2']);

        var result;
        new this.CommodityTypeResource().getTradeItemIds('commodity-type-id')
            .then(function(ids) {
                result = ids;
            });
        this.$httpBackend.flush();

        expect(result).toEqual(['trade-item-1', 'trade-item-2']);
    });

    it('should reject when the trade items request fails', function() {
        this.$httpBackend
            .expectGET(this.openlmisUrlFactory('/api/commodityTypes/commodity-type-id/tradeItems'))
            .respond(404, {
                message: 'Commodity Type not found'
            });

        var rejected = false;
        new this.CommodityTypeResource().getTradeItemIds('commodity-type-id')
            .catch(function() {
                rejected = true;
            });
        this.$httpBackend.flush();

        expect(rejected).toBe(true);
    });

    afterEach(function() {
        this.$httpBackend.verifyNoOutstandingRequest();
        this.$httpBackend.verifyNoOutstandingExpectation();
    });
});
