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

describe('openlmis.administration.vaccineForecasting route', function() {

    beforeEach(function() {
        module('admin-vaccine-forecasting');

        inject(function($injector) {
            this.$state = $injector.get('$state');
            this.VACCINE_FORECAST_RIGHTS = $injector.get('VACCINE_FORECAST_RIGHTS');
        });

        this.state = this.$state.get('openlmis.administration.vaccineForecasting');
    });

    it('should be reachable under administration', function() {
        expect(this.state.url).toEqual('/vaccine-forecasting');
        expect(this.state.showInNavigation).toBe(true);
    });

    it('should require the right to manage vaccine forecasting', function() {
        expect(this.state.accessRights).toEqual([this.VACCINE_FORECAST_RIGHTS.VACCINE_FORECAST_MANAGE]);
        expect(this.state.accessRights).toEqual(['VACCINE_FORECAST_MANAGE']);
    });

    it('should render the vaccine forecasting template', function() {
        expect(this.state.views['@'].templateUrl)
            .toEqual('admin-vaccine-forecasting/admin-vaccine-forecasting.html');
    });

    it('should be labelled with a translated name', function() {
        expect(this.state.label).toEqual('adminVaccineForecasting.label');
    });
});
