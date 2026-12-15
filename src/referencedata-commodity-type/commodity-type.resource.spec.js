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

    afterEach(function() {
        this.$httpBackend.verifyNoOutstandingRequest();
        this.$httpBackend.verifyNoOutstandingExpectation();
    });
});
