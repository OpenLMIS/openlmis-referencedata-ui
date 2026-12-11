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

describe('TradeItemResource', function() {

    beforeEach(function() {
        module('referencedata-trade-item');

        inject(function($injector) {
            this.$httpBackend = $injector.get('$httpBackend');
            this.$rootScope = $injector.get('$rootScope');
            this.TradeItemResource = $injector.get('TradeItemResource');
            this.openlmisUrlFactory = $injector.get('openlmisUrlFactory');
        });

        this.tradeItem = {
            id: 'trade-item-id',
            gtin: '05890123456786',
            manufacturer: {
                id: 'manufacturer-id'
            },
            classifications: []
        };
        this.newTradeItem = {
            manufacturer: {
                id: 'manufacturer-id'
            },
            classifications: []
        };

        this.tradeItemResource = new this.TradeItemResource();
    });

    describe('update', function() {

        it('should PUT a stored trade item to /api/tradeItems without an id in the path', function() {
            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/tradeItems'), this.tradeItem)
                .respond(200, this.tradeItem);

            var result;
            this.tradeItemResource.update(this.tradeItem)
                .then(function(tradeItem) {
                    result = tradeItem;
                });
            this.$httpBackend.flush();

            expect(angular.toJson(result)).toEqual(angular.toJson(this.tradeItem));
        });

        it('should PUT a new trade item to /api/tradeItems', function() {
            var created = angular.extend({
                id: 'created-id'
            }, this.newTradeItem);

            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/tradeItems'), this.newTradeItem)
                .respond(200, created);

            var result;
            this.tradeItemResource.update(this.newTradeItem)
                .then(function(tradeItem) {
                    result = tradeItem;
                });
            this.$httpBackend.flush();

            expect(result.id).toEqual('created-id');
        });

        it('should send an explicit null manufacturer', function() {
            var sent;
            this.tradeItem.manufacturer = null;

            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/tradeItems'), function(body) {
                    sent = angular.fromJson(body);
                    return true;
                })
                .respond(200, this.tradeItem);

            this.tradeItemResource.update(this.tradeItem);
            this.$httpBackend.flush();

            expect(sent.hasOwnProperty('manufacturer')).toBe(true);
            expect(sent.manufacturer).toBeNull();
        });

        it('should reject on failed request', function() {
            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/tradeItems'), this.tradeItem)
                .respond(400);

            var rejected;
            this.tradeItemResource.update(this.tradeItem)
                .catch(function() {
                    rejected = true;
                });
            this.$httpBackend.flush();

            expect(rejected).toEqual(true);
        });

        it('should reject if nothing was given', function() {
            var rejected;
            this.tradeItemResource.update()
                .catch(function() {
                    rejected = true;
                });
            this.$rootScope.$apply();

            expect(rejected).toBe(true);
        });
    });

    afterEach(function() {
        this.$httpBackend.verifyNoOutstandingRequest();
        this.$httpBackend.verifyNoOutstandingExpectation();
    });
});
