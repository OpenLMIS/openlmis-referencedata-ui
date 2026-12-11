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

describe('ManufacturerListController', function() {

    beforeEach(function() {
        module('admin-manufacturer-list');

        inject(function($injector) {
            this.$controller = $injector.get('$controller');
            this.$state = $injector.get('$state');
            this.isoCountryService = $injector.get('isoCountryService');
            this.messageService = $injector.get('messageService');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
        });

        this.manufacturers = [
            new this.ManufacturerDataBuilder().build(),
            new this.ManufacturerDataBuilder().build()
        ];
        this.countries = [{
            code: 'FR',
            name: 'France'
        }];
        this.stateParams = {
            page: 2,
            size: 10,
            name: 'ac',
            countryCode: 'US',
            active: 'false'
        };

        spyOn(this.messageService, 'get').andCallFake(function(key) {
            return 'msg:' + key;
        });
        spyOn(this.isoCountryService, 'getName').andCallFake(function(code) {
            return code === 'ZZ' ? 'Country unknown, please update' : code;
        });

        this.vm = this.$controller('ManufacturerListController', {
            manufacturers: this.manufacturers,
            countries: this.countries,
            $stateParams: this.stateParams
        });
        this.vm.$onInit();

        spyOn(this.$state, 'go').andReturn();
    });

    describe('$onInit', function() {

        it('should expose manufacturers and countries', function() {
            expect(this.vm.manufacturers).toEqual(this.manufacturers);
            expect(this.vm.countries).toEqual(this.countries);
        });

        it('should offer the unknown country before the countries', function() {
            expect(this.vm.countryOptions).toEqual([{
                code: 'ZZ',
                name: 'Country unknown, please update'
            }, {
                code: 'FR',
                name: 'France'
            }]);
        });

        it('should offer active and inactive as the URL values', function() {
            expect(this.vm.activeOptions).toEqual([{
                value: 'true',
                name: 'msg:adminManufacturerList.activeOnly'
            }, {
                value: 'false',
                name: 'msg:adminManufacturerList.inactiveOnly'
            }]);
        });

        it('should keep the filters from the URL', function() {
            expect(this.vm.name).toEqual('ac');
            expect(this.vm.countryCode).toEqual('US');
            expect(this.vm.active).toEqual('false');
        });
    });

    describe('search', function() {

        it('should reload the state with the filters from the first page', function() {
            this.vm.name = 'bo';
            this.vm.countryCode = 'ZZ';
            this.vm.active = 'true';

            this.vm.search();

            expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.manufacturers', {
                page: 0,
                size: 10,
                name: 'bo',
                countryCode: 'ZZ',
                active: 'true'
            }, {
                reload: true
            });
        });

        it('should drop empty filters', function() {
            this.vm.name = '';
            this.vm.countryCode = null;
            this.vm.active = null;

            this.vm.search();

            expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.manufacturers', {
                page: 0,
                size: 10,
                name: null,
                countryCode: null,
                active: null
            }, {
                reload: true
            });
        });
    });

    describe('getCountryName', function() {

        it('should name the country through the country service', function() {
            expect(this.vm.getCountryName('ZZ')).toEqual('Country unknown, please update');
            expect(this.isoCountryService.getName).toHaveBeenCalledWith('ZZ');
        });
    });
});
