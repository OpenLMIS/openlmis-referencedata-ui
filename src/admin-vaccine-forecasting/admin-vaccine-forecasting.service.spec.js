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

describe('adminVaccineForecastingService', function() {

    beforeEach(function() {
        module('admin-vaccine-forecasting');

        inject(function($injector) {
            this.$httpBackend = $injector.get('$httpBackend');
            this.$rootScope = $injector.get('$rootScope');
            this.openlmisUrlFactory = $injector.get('openlmisUrlFactory');
            this.adminVaccineForecastingService = $injector.get('adminVaccineForecastingService');
        });

        this.flush = function(promise) {
            var result;
            this.resolved = false;
            var spec = this;
            promise.then(function(response) {
                result = response;
                spec.resolved = true;
            });
            this.$httpBackend.flush();
            this.$rootScope.$apply();
            return result;
        };

        this.segment = {
            id: 'segment-id',
            code: 'CHB1',
            name: 'Children below 1',
            populationPercentage: 3.5
        };
        this.setting = {
            id: 'setting-id',
            programId: 'program-id',
            orderableId: 'orderable-id',
            populationSegmentId: 'segment-id',
            dosesPerTarget: 1,
            coveragePercentage: 95,
            wastagePercentage: 50,
            bufferMonths: null
        };
        this.supplyRatio = {
            id: 'ratio-id',
            vaccineOrderableId: 'vaccine-id',
            supplyOrderableId: 'supply-id',
            type: 'DOSE',
            ratio: 1.11
        };
    });

    afterEach(function() {
        this.$httpBackend.verifyNoOutstandingExpectation();
        this.$httpBackend.verifyNoOutstandingRequest();
    });

    describe('population segments', function() {

        it('should return the content of the unpaged segment list', function() {
            this.$httpBackend
                .expectGET(this.openlmisUrlFactory('/api/populationSegments'))
                .respond(200, {
                    content: [this.segment]
                });

            var result = this.flush(this.adminVaccineForecastingService.getPopulationSegments());

            expect(angular.toJson(result)).toEqual(angular.toJson([this.segment]));
        });

        it('should create a segment', function() {
            this.$httpBackend
                .expectPOST(this.openlmisUrlFactory('/api/populationSegments'), this.segment)
                .respond(201, this.segment);

            var result = this.flush(this.adminVaccineForecastingService.createPopulationSegment(this.segment));

            expect(result.id).toEqual('segment-id');
        });

        it('should update a segment by its id', function() {
            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/populationSegments/segment-id'), this.segment)
                .respond(200, this.segment);

            var result = this.flush(this.adminVaccineForecastingService.updatePopulationSegment(this.segment));

            expect(result.id).toEqual('segment-id');
        });

        it('should remove a segment by its id', function() {
            this.$httpBackend
                .expectDELETE(this.openlmisUrlFactory('/api/populationSegments/segment-id'))
                .respond(204);

            this.flush(this.adminVaccineForecastingService.removePopulationSegment(this.segment));

            expect(this.resolved).toBe(true);
        });
    });

    describe('forecasting settings', function() {

        it('should return the settings of one program', function() {
            this.$httpBackend
                .expectGET(this.openlmisUrlFactory('/api/forecastingSettings?programId=program-id'))
                .respond(200, {
                    content: [this.setting]
                });

            var result = this.flush(this.adminVaccineForecastingService.getForecastingSettings('program-id'));

            expect(angular.toJson(result)).toEqual(angular.toJson([this.setting]));
        });

        it('should create a setting', function() {
            this.$httpBackend
                .expectPOST(this.openlmisUrlFactory('/api/forecastingSettings'), this.setting)
                .respond(201, this.setting);

            var result = this.flush(this.adminVaccineForecastingService.createForecastingSetting(this.setting));

            expect(result.id).toEqual('setting-id');
        });

        it('should update a setting by its id', function() {
            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/forecastingSettings/setting-id'), this.setting)
                .respond(200, this.setting);

            var result = this.flush(this.adminVaccineForecastingService.updateForecastingSetting(this.setting));

            expect(result.id).toEqual('setting-id');
        });

        it('should remove a setting by its id', function() {
            this.$httpBackend
                .expectDELETE(this.openlmisUrlFactory('/api/forecastingSettings/setting-id'))
                .respond(204);

            this.flush(this.adminVaccineForecastingService.removeForecastingSetting(this.setting));

            expect(this.resolved).toBe(true);
        });
    });

    describe('supply ratios', function() {

        it('should return the content of the unpaged ratio list', function() {
            this.$httpBackend
                .expectGET(this.openlmisUrlFactory('/api/supplyRatios'))
                .respond(200, {
                    content: [this.supplyRatio]
                });

            var result = this.flush(this.adminVaccineForecastingService.getSupplyRatios());

            expect(angular.toJson(result)).toEqual(angular.toJson([this.supplyRatio]));
        });

        it('should create a ratio', function() {
            this.$httpBackend
                .expectPOST(this.openlmisUrlFactory('/api/supplyRatios'), this.supplyRatio)
                .respond(201, this.supplyRatio);

            var result = this.flush(this.adminVaccineForecastingService.createSupplyRatio(this.supplyRatio));

            expect(result.id).toEqual('ratio-id');
        });

        it('should update a ratio by its id', function() {
            this.$httpBackend
                .expectPUT(this.openlmisUrlFactory('/api/supplyRatios/ratio-id'), this.supplyRatio)
                .respond(200, this.supplyRatio);

            var result = this.flush(this.adminVaccineForecastingService.updateSupplyRatio(this.supplyRatio));

            expect(result.id).toEqual('ratio-id');
        });

        it('should remove a ratio by its id', function() {
            this.$httpBackend
                .expectDELETE(this.openlmisUrlFactory('/api/supplyRatios/ratio-id'))
                .respond(204);

            this.flush(this.adminVaccineForecastingService.removeSupplyRatio(this.supplyRatio));

            expect(this.resolved).toBe(true);
        });
    });

    describe('orderables', function() {

        it('should return the orderables of a program by its code', function() {
            this.$httpBackend
                .expectGET(this.openlmisUrlFactory('/api/orderables?program=PRG004'))
                .respond(200, {
                    content: [{
                        id: 'orderable-id'
                    }]
                });

            var result = this.flush(this.adminVaccineForecastingService.getProgramOrderables('PRG004'));

            expect(result.length).toBe(1);
            expect(result[0].id).toEqual('orderable-id');
        });

        it('should return the orderables with the given ids', function() {
            this.$httpBackend
                .expectGET(this.openlmisUrlFactory('/api/orderables?id=vaccine-id&id=supply-id'))
                .respond(200, {
                    content: [{
                        id: 'vaccine-id'
                    }, {
                        id: 'supply-id'
                    }]
                });

            var result = this.flush(
                this.adminVaccineForecastingService.getOrderablesByIds(['vaccine-id', 'supply-id'])
            );

            expect(result.length).toBe(2);
        });

        it('should not request orderables for an empty id list', function() {
            var result;
            this.adminVaccineForecastingService.getOrderablesByIds([])
                .then(function(response) {
                    result = response;
                });
            this.$rootScope.$apply();

            expect(result).toEqual([]);
        });
    });
});
