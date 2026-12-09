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

describe('openlmis.administration.manufacturers.edit state', function() {

    beforeEach(function() {
        module('openlmis-modal-state', function($provide) {
            $provide.provider('modalState', function($stateProvider) {
                return $stateProvider;
            });
        });
        module('admin-manufacturer-edit');

        inject(function($injector) {
            this.$state = $injector.get('$state');
            this.$q = $injector.get('$q');
            this.$rootScope = $injector.get('$rootScope');
            this.alertService = $injector.get('alertService');
            this.stateTrackerService = $injector.get('stateTrackerService');
            this.ManufacturerResource = $injector.get('ManufacturerResource');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
        });

        this.state = this.$state.get('openlmis.administration.manufacturers.edit');
        this.manufacturer = new this.ManufacturerDataBuilder().build();

        spyOn(this.alertService, 'error');
        spyOn(this.stateTrackerService, 'goToPreviousState');
        spyOn(this.$state, 'go');
        spyOn(this.ManufacturerResource.prototype, 'get');

        this.resolveManufacturer = function(id) {
            var test = this;

            test.resolved = 'pending';
            this.$q.when(this.state.resolve.manufacturer(
                this.$q, this.$state, {
                    id: id,
                    name: 'ac',
                    page: 1,
                    size: 10
                }, this.alertService, this.ManufacturerResource
            )).then(function(manufacturer) {
                test.resolved = manufacturer;
            }, function() {
                test.resolved = 'rejected';
            });
            this.$rootScope.$apply();
        };
    });

    it('should require the manufacturers manage right', function() {
        expect(this.state.accessRights).toEqual(['MANUFACTURERS_MANAGE']);
    });

    it('should open on /edit/:id', function() {
        expect(this.state.url).toEqual('/edit/:id');
        expect(this.state.templateUrl).toEqual('admin-manufacturer-edit/manufacturer-edit.html');
        expect(this.state.controller).toEqual('ManufacturerEditController');
    });

    it('should resolve no manufacturer when adding', function() {
        this.resolveManufacturer(undefined);

        expect(this.resolved).toBeUndefined();
        expect(this.ManufacturerResource.prototype.get).not.toHaveBeenCalled();
    });

    it('should resolve the manufacturer when editing', function() {
        this.ManufacturerResource.prototype.get.andReturn(this.$q.resolve(this.manufacturer));

        this.resolveManufacturer(this.manufacturer.id);

        expect(this.ManufacturerResource.prototype.get).toHaveBeenCalledWith(this.manufacturer.id);
        expect(this.resolved).toEqual(this.manufacturer);
    });

    it('should report a manufacturer that could not be loaded and go to the list it was opened from', function() {
        this.ManufacturerResource.prototype.get.andReturn(this.$q.resolve(undefined));

        this.resolveManufacturer('bad');

        expect(this.resolved).toEqual('rejected');
        expect(this.alertService.error).toHaveBeenCalledWith('adminManufacturerEdit.notFound');
        expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.manufacturers', {
            name: 'ac',
            page: 1,
            size: 10
        });

        expect(this.stateTrackerService.goToPreviousState).not.toHaveBeenCalled();
    });

    it('should report a failed request and go to the list', function() {
        this.ManufacturerResource.prototype.get.andReturn(this.$q.reject());

        this.resolveManufacturer('bad');

        expect(this.resolved).toEqual('rejected');
        expect(this.alertService.error).toHaveBeenCalledWith('adminManufacturerEdit.notFound');
        expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.manufacturers', {
            name: 'ac',
            page: 1,
            size: 10
        });
    });
});
