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

describe('ManufacturerEditController', function() {

    beforeEach(function() {
        module('admin-manufacturer-edit');

        inject(function($injector) {
            this.$controller = $injector.get('$controller');
            this.$rootScope = $injector.get('$rootScope');
            this.$q = $injector.get('$q');
            this.confirmService = $injector.get('confirmService');
            this.stateTrackerService = $injector.get('stateTrackerService');
            this.loadingModalService = $injector.get('loadingModalService');
            this.notificationService = $injector.get('notificationService');
            this.isoCountryService = $injector.get('isoCountryService');
            this.ManufacturerResource = $injector.get('ManufacturerResource');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
        });

        this.manufacturer = new this.ManufacturerDataBuilder().build();
        this.countries = [{
            code: 'FR',
            name: 'France'
        }, {
            code: 'US',
            name: 'United States'
        }];

        this.confirmDeferred = this.$q.defer();
        this.saveDeferred = this.$q.defer();

        spyOn(this.confirmService, 'confirm').andReturn(this.confirmDeferred.promise);
        spyOn(this.stateTrackerService, 'goToPreviousState').andReturn(true);
        spyOn(this.ManufacturerResource.prototype, 'update').andReturn(this.saveDeferred.promise);
        spyOn(this.ManufacturerResource.prototype, 'create').andReturn(this.saveDeferred.promise);
        spyOn(this.loadingModalService, 'open').andReturn(true);
        spyOn(this.loadingModalService, 'close').andReturn(true);
        spyOn(this.notificationService, 'success');
        spyOn(this.notificationService, 'error');
        spyOn(this.isoCountryService, 'getCountries').andReturn(this.countries);
        spyOn(this.isoCountryService, 'getName').andCallFake(function(code) {
            return code === 'ZZ' ? 'Country unknown, please update' : code;
        });

        this.initController = function(manufacturer) {
            this.vm = this.$controller('ManufacturerEditController', {
                manufacturer: manufacturer
            });
            this.vm.$onInit();
        };

        this.initController(this.manufacturer);
    });

    describe('$onInit', function() {

        it('should expose the manufacturer in edit mode', function() {
            expect(this.vm.manufacturer).toEqual(this.manufacturer);
            expect(this.vm.editMode).toBe(true);
        });

        it('should start an active manufacturer in add mode', function() {
            this.initController(undefined);

            expect(this.vm.manufacturer).toEqual({
                active: true
            });

            expect(this.vm.editMode).toBe(false);
        });

        it('should offer the countries without the unknown country', function() {
            expect(this.vm.countries).toEqual(this.countries);
        });

        it('should keep the unknown country of a stored manufacturer selectable', function() {
            this.initController(new this.ManufacturerDataBuilder()
                .withCountryCode('ZZ')
                .build());

            expect(this.vm.countries[0]).toEqual({
                code: 'ZZ',
                name: 'Country unknown, please update'
            });

            expect(this.vm.countries.slice(1)).toEqual(this.countries);
            expect(this.vm.manufacturer.countryCode).toEqual('ZZ');
        });
    });

    describe('save', function() {

        it('should not save if the user does not confirm', function() {
            this.vm.save();
            this.confirmDeferred.reject();
            this.$rootScope.$apply();

            expect(this.ManufacturerResource.prototype.update).not.toHaveBeenCalled();
            expect(this.ManufacturerResource.prototype.create).not.toHaveBeenCalled();
        });

        it('should send blank e-mail and address as null', function() {
            this.vm.manufacturer.email = '';
            this.vm.manufacturer.address = '  ';

            this.vm.save();
            this.confirmDeferred.resolve();
            this.$rootScope.$apply();

            var sent = this.ManufacturerResource.prototype.update.mostRecentCall.args[0];

            expect(sent.email).toBeNull();
            expect(sent.address).toBeNull();
        });

        it('should keep a multi-line address', function() {
            this.vm.manufacturer.address = 'Street 1\nCity';

            this.vm.save();
            this.confirmDeferred.resolve();
            this.$rootScope.$apply();

            expect(this.ManufacturerResource.prototype.update.mostRecentCall.args[0].address)
                .toEqual('Street 1\nCity');
        });

        describe('while editing', function() {

            it('should ask to save', function() {
                this.vm.save();

                expect(this.confirmService.confirm).toHaveBeenCalledWith(
                    'adminManufacturerEdit.save.question',
                    'adminManufacturerEdit.save'
                );
            });

            it('should update the manufacturer and go back', function() {
                this.vm.save();
                this.confirmDeferred.resolve();
                this.saveDeferred.resolve(this.manufacturer);
                this.$rootScope.$apply();

                expect(this.loadingModalService.open).toHaveBeenCalled();
                expect(this.ManufacturerResource.prototype.update).toHaveBeenCalledWith(this.manufacturer);
                expect(this.ManufacturerResource.prototype.create).not.toHaveBeenCalled();
                expect(this.notificationService.success).toHaveBeenCalledWith('adminManufacturerEdit.save.success');
                expect(this.stateTrackerService.goToPreviousState).toHaveBeenCalled();
            });

            it('should show the server message and stay open when the save fails', function() {
                this.vm.save();
                this.confirmDeferred.resolve();
                this.saveDeferred.reject({
                    status: 400,
                    data: {
                        content: {
                            messageKey: 'referenceData.error.manufacturer.code.duplicated',
                            message: 'A manufacturer with this code already exists'
                        },
                        status: 400
                    }
                });
                this.$rootScope.$apply();

                expect(this.notificationService.error)
                    .toHaveBeenCalledWith('A manufacturer with this code already exists');

                expect(this.loadingModalService.close).toHaveBeenCalled();
                expect(this.stateTrackerService.goToPreviousState).not.toHaveBeenCalled();
            });

            it('should show the failure message when the server sends none', function() {
                this.vm.save();
                this.confirmDeferred.resolve();
                this.saveDeferred.reject();
                this.$rootScope.$apply();

                expect(this.notificationService.error).toHaveBeenCalledWith('adminManufacturerEdit.save.failure');
            });
        });

        describe('while adding', function() {

            beforeEach(function() {
                this.initController(undefined);
                this.vm.manufacturer.code = 'NEW';
            });

            it('should ask to create', function() {
                this.vm.save();

                expect(this.confirmService.confirm).toHaveBeenCalledWith(
                    'adminManufacturerEdit.create.question',
                    'adminManufacturerEdit.create'
                );
            });

            it('should create the manufacturer and go back', function() {
                this.vm.save();
                this.confirmDeferred.resolve();
                this.saveDeferred.resolve({});
                this.$rootScope.$apply();

                expect(this.ManufacturerResource.prototype.create).toHaveBeenCalledWith({
                    active: true,
                    code: 'NEW',
                    address: null,
                    email: null
                });

                expect(this.ManufacturerResource.prototype.update).not.toHaveBeenCalled();
                expect(this.notificationService.success).toHaveBeenCalledWith('adminManufacturerEdit.create.success');
                expect(this.stateTrackerService.goToPreviousState).toHaveBeenCalled();
            });

            it('should show the failure message when the server sends none', function() {
                this.vm.save();
                this.confirmDeferred.resolve();
                this.saveDeferred.reject();
                this.$rootScope.$apply();

                expect(this.notificationService.error).toHaveBeenCalledWith('adminManufacturerEdit.create.failure');
            });
        });
    });
});
