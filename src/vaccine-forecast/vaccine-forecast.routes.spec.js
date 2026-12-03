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

describe('vaccine forecast routes', function() {

    var ALL_FORECAST_RIGHTS = [
        'VACCINE_FORECAST_PREPARE',
        'VACCINE_FORECAST_SUBMIT',
        'VACCINE_FORECAST_AUTHORIZE',
        'VACCINE_FORECAST_APPROVE'
    ];

    beforeEach(function() {
        module('vaccine-forecast');

        inject(function($injector) {
            this.$state = $injector.get('$state');
        });
    });

    describe('openlmis.vaccineForecasting', function() {

        beforeEach(function() {
            this.state = this.$state.get('openlmis.vaccineForecasting');
        });

        it('should be an abstract menu of its own', function() {
            expect(this.state.abstract).toBe(true);
            expect(this.state.showInNavigation).toBe(true);
            expect(this.state.url).toEqual('/vaccine-forecasting');
            expect(this.state.label).toEqual('vaccineForecast.label');
        });

        it('should be shown through its children, without rights of its own', function() {
            expect(this.state.accessRights).toBeUndefined();
        });
    });

    describe('openlmis.vaccineForecasting.forecasts', function() {

        beforeEach(function() {
            this.state = this.$state.get('openlmis.vaccineForecasting.forecasts');
        });

        it('should be shown in navigation', function() {
            expect(this.state.url).toEqual('/forecasts');
            expect(this.state.showInNavigation).toBe(true);
            expect(this.state.label).toEqual('vaccineForecast.forecasts.label');
        });

        it('should be open to every forecast workflow right', function() {
            expect(this.state.accessRights).toEqual(ALL_FORECAST_RIGHTS);
        });

        it('should take the filters to start from as a non-URL parameter', function() {
            expect(this.state.params).toEqual({
                filters: null
            });
        });

        it('should render the list page without resolving anything', function() {
            expect(this.state.views['@'].templateUrl).toEqual('vaccine-forecast/vaccine-forecast-list.html');
            expect(this.state.resolve).toBeUndefined();
        });
    });

    describe('openlmis.vaccineForecasting.approval', function() {

        beforeEach(function() {
            this.state = this.$state.get('openlmis.vaccineForecasting.approval');
        });

        it('should be shown in navigation', function() {
            expect(this.state.url).toEqual('/approvals');
            expect(this.state.showInNavigation).toBe(true);
            expect(this.state.label).toEqual('vaccineForecast.approval.label');
        });

        it('should require the approve right', function() {
            expect(this.state.accessRights).toEqual(['VACCINE_FORECAST_APPROVE']);
        });

        it('should take the program to show as a non-URL parameter', function() {
            expect(this.state.params).toEqual({
                programId: null
            });
        });

        it('should render the approval page without resolving anything', function() {
            expect(this.state.views['@'].templateUrl).toEqual('vaccine-forecast/vaccine-forecast-approval.html');
            expect(this.state.resolve).toBeUndefined();
        });
    });

    describe('openlmis.vaccineForecasting.forecast', function() {

        beforeEach(function() {
            this.state = this.$state.get('openlmis.vaccineForecasting.forecast');
        });

        it('should not be shown in navigation', function() {
            expect(this.state.url).toEqual('/forecasts/:id?from');
            expect(this.state.showInNavigation).toBeFalsy();
        });

        it('should be open to every forecast workflow right', function() {
            expect(this.state.accessRights).toEqual(ALL_FORECAST_RIGHTS);
        });

        it('should take the products without a setting and the list filters as non-URL parameters', function() {
            expect(this.state.params).toEqual({
                productsWithoutSetting: null,
                filters: null
            });
        });

        it('should keep where it was opened from in the URL, so that a reload keeps it', function() {
            expect(this.$state.href('openlmis.vaccineForecasting.forecast', {
                id: 'f1',
                from: 'approval'
            })).toEqual('#!/vaccine-forecasting/forecasts/f1?from=approval');
        });

        it('should render the detail page without resolving anything', function() {
            expect(this.state.views['@'].templateUrl).toEqual('vaccine-forecast/vaccine-forecast-detail.html');
            expect(this.state.resolve).toBeUndefined();
        });
    });

    it('should give the approval list and a forecast different URLs', function() {
        expect(this.$state.href('openlmis.vaccineForecasting.approval'))
            .toEqual('#!/vaccine-forecasting/approvals');

        expect(this.$state.href('openlmis.vaccineForecasting.forecast', {
            id: 'f1'
        })).toEqual('#!/vaccine-forecasting/forecasts/f1');
    });
});
