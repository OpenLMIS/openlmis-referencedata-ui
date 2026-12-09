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

describe('vaccineForecastService', function() {

    beforeEach(function() {
        module('vaccine-forecast');

        inject(function($injector) {
            this.$httpBackend = $injector.get('$httpBackend');
            this.$rootScope = $injector.get('$rootScope');
            this.openlmisUrlFactory = $injector.get('openlmisUrlFactory');
            this.vaccineForecastService = $injector.get('vaccineForecastService');
        });

        this.flush = function(promise) {
            var result;
            promise.then(function(response) {
                result = response;
            });
            this.$httpBackend.flush();
            this.$rootScope.$apply();
            return result;
        };

        this.url = function(path) {
            return this.openlmisUrlFactory(path);
        };

        this.forecast = {
            id: 'forecast-id',
            facilityId: 'facility-id',
            programId: 'program-id',
            targetYear: 2027,
            status: 'DRAFT'
        };
    });

    afterEach(function() {
        this.$httpBackend.verifyNoOutstandingExpectation();
        this.$httpBackend.verifyNoOutstandingRequest();
    });

    describe('search', function() {

        it('should send every status and no page size, and return the content', function() {
            this.$httpBackend
                .expectGET(this.url('/api/forecasts?facilityId=facility-id&programId=program-id' +
                    '&status=DRAFT&status=REJECTED&targetYear=2027'))
                .respond(200, {
                    content: [this.forecast]
                });

            var result = this.flush(this.vaccineForecastService.search({
                facilityId: 'facility-id',
                programId: 'program-id',
                targetYear: 2027,
                status: ['DRAFT', 'REJECTED']
            }));

            expect(angular.toJson(result)).toEqual(angular.toJson([this.forecast]));
        });

        it('should leave out the filters that are not set', function() {
            this.$httpBackend
                .expectGET(this.url('/api/forecasts?programId=program-id'))
                .respond(200, {
                    content: []
                });

            var result = this.flush(this.vaccineForecastService.search({
                facilityId: '',
                programId: 'program-id',
                targetYear: null,
                status: []
            }));

            expect(result).toEqual([]);
        });
    });

    it('should list the forecasts waiting for approval in a program', function() {
        this.$httpBackend
            .expectGET(this.url('/api/forecasts/forApproval?programId=program-id'))
            .respond(200, {
                content: [this.forecast]
            });

        var result = this.flush(this.vaccineForecastService.getForApproval('program-id'));

        expect(result.length).toBe(1);
        expect(result[0].id).toEqual('forecast-id');
    });

    it('should get a forecast', function() {
        this.$httpBackend
            .expectGET(this.url('/api/forecasts/forecast-id'))
            .respond(200, this.forecast);

        var result = this.flush(this.vaccineForecastService.get('forecast-id'));

        expect(result.targetYear).toEqual(2027);
    });

    describe('prepare', function() {

        it('should send the catchment population when given', function() {
            this.$httpBackend
                .expectPOST(this.url('/api/forecasts/prepare'), {
                    facilityId: 'facility-id',
                    programId: 'program-id',
                    targetYear: 2027,
                    catchmentPopulation: 10000
                })
                .respond(201, this.forecast);

            var result = this.flush(this.vaccineForecastService.prepare({
                facilityId: 'facility-id',
                programId: 'program-id',
                targetYear: 2027,
                catchmentPopulation: 10000
            }));

            expect(result.id).toEqual('forecast-id');
        });

        it('should leave out an empty catchment population', function() {
            var sent;
            this.$httpBackend
                .expectPOST(this.url('/api/forecasts/prepare'))
                .respond(function(method, url, body) {
                    sent = angular.fromJson(body);
                    return [201, {}];
                });

            this.flush(this.vaccineForecastService.prepare({
                facilityId: 'facility-id',
                programId: 'program-id',
                targetYear: 2027,
                catchmentPopulation: null
            }));

            expect(sent).toEqual({
                facilityId: 'facility-id',
                programId: 'program-id',
                targetYear: 2027
            });
        });
    });

    ['submit', 'authorize', 'approve'].forEach(function(action) {
        it('should ' + action + ' a forecast', function() {
            this.$httpBackend
                .expectPOST(this.url('/api/forecasts/forecast-id/' + action))
                .respond(200, this.forecast);

            var result = this.flush(this.vaccineForecastService[action]('forecast-id'));

            expect(result.id).toEqual('forecast-id');
        });
    });

    it('should reject a forecast with its reasons and comment', function() {
        var rejection = {
            rejectionReasonIds: ['reason-id'],
            generalComments: 'Wrong year'
        };
        this.$httpBackend
            .expectPOST(this.url('/api/forecasts/forecast-id/reject'), rejection)
            .respond(200, this.forecast);

        var result = this.flush(this.vaccineForecastService.reject('forecast-id', rejection));

        expect(result.id).toEqual('forecast-id');
    });

    it('should delete a forecast', function() {
        this.$httpBackend
            .expectDELETE(this.url('/api/forecasts/forecast-id'))
            .respond(204);

        var resolved = false;
        this.vaccineForecastService.remove('forecast-id')
            .then(function() {
                resolved = true;
            });
        this.$httpBackend.flush();
        this.$rootScope.$apply();

        expect(resolved).toBe(true);
    });

    it('should read the rejection reasons from their content', function() {
        this.$httpBackend
            .expectGET(this.url('/api/rejectionReasons'))
            .respond(200, {
                content: [{
                    id: 'reason-id'
                }]
            });

        var result = this.flush(this.vaccineForecastService.getRejectionReasons());

        expect(result.length).toBe(1);
        expect(result[0].id).toEqual('reason-id');
    });

    describe('getOrderablesByIds', function() {

        it('should request the orderables by id', function() {
            this.$httpBackend
                .expectGET(this.url('/api/orderables?id=vaccine-id&id=supply-id'))
                .respond(200, {
                    content: [{
                        id: 'vaccine-id'
                    }, {
                        id: 'supply-id'
                    }]
                });

            var result = this.flush(this.vaccineForecastService.getOrderablesByIds(['vaccine-id', 'supply-id']));

            expect(result.length).toBe(2);
        });

        it('should not request orderables for an empty id list', function() {
            var result;
            this.vaccineForecastService.getOrderablesByIds([])
                .then(function(response) {
                    result = response;
                });
            this.$rootScope.$apply();

            expect(result).toEqual([]);
        });
    });
});
