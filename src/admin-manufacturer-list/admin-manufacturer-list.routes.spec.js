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

describe('openlmis.administration.manufacturers state', function() {

    'use strict';

    beforeEach(function() {
        module('admin-manufacturer-list');

        inject(function($injector) {
            this.$state = $injector.get('$state');
            this.$location = $injector.get('$location');
            this.$rootScope = $injector.get('$rootScope');
            this.$q = $injector.get('$q');
            this.$templateCache = $injector.get('$templateCache');
            this.ManufacturerResource = $injector.get('ManufacturerResource');
            this.ManufacturerDataBuilder = $injector.get('ManufacturerDataBuilder');
            this.isoCountryService = $injector.get('isoCountryService');
            this.offlineService = $injector.get('offlineService');
            this.paginationService = $injector.get('paginationService');
            this.alertService = $injector.get('alertService');
        });

        this.acme = new this.ManufacturerDataBuilder()
            .withName('Acme')
            .withCountryCode('US')
            .build();
        this.acmeLabs = new this.ManufacturerDataBuilder()
            .withName('acme labs')
            .withCountryCode('GB')
            .withActive(false)
            .build();
        this.bocs = new this.ManufacturerDataBuilder()
            .withName('bocs')
            .withCountryCode('US')
            .build();
        this.zeta = new this.ManufacturerDataBuilder()
            .withName('Zeta')
            .withCountryCode('ZZ')
            .build();

        spyOn(this.ManufacturerResource.prototype, 'getAll').andReturn(this.$q.resolve([
            this.zeta, this.bocs, this.acmeLabs, this.acme
        ]));
        spyOn(this.ManufacturerResource.prototype, 'query');

        this.countries = [{
            code: 'FR',
            name: 'France'
        }];
        spyOn(this.isoCountryService, 'getCountries').andReturn(this.countries);
        spyOn(this.alertService, 'error');

        this.$state.go('openlmis');
        this.$rootScope.$apply();

        this.goToUrl = function(url) {
            this.$location.url(url);
            this.$rootScope.$apply();
        };

        this.getResolvedValue = function(name) {
            return this.$state.$current.locals.globals[name];
        };
    });

    it('should be available under /administration/manufacturers URL', function() {
        this.goToUrl('/administration/manufacturers');

        expect(this.$state.current.name).toEqual('openlmis.administration.manufacturers');
    });

    it('should use html template', function() {
        spyOn(this.$templateCache, 'get').andCallThrough();

        this.goToUrl('/administration/manufacturers');

        expect(this.$templateCache.get).toHaveBeenCalledWith('admin-manufacturer-list/manufacturer-list.html');
    });

    it('should require the manufacturers manage right', function() {
        expect(this.$state.get('openlmis.administration.manufacturers').accessRights)
            .toEqual(['MANUFACTURERS_MANAGE']);
    });

    it('should resolve countries', function() {
        this.goToUrl('/administration/manufacturers');

        expect(this.getResolvedValue('countries')).toEqual(this.countries);
    });

    it('should load every manufacturer once and sort them by name ignoring case', function() {
        this.goToUrl('/administration/manufacturers');

        expect(this.ManufacturerResource.prototype.getAll).toHaveBeenCalledWith();
        expect(this.ManufacturerResource.prototype.getAll.callCount).toBe(1);
        expect(this.ManufacturerResource.prototype.query).not.toHaveBeenCalled();
        expect(this.getResolvedValue('manufacturers')).toEqual([
            this.acme, this.acmeLabs, this.bocs, this.zeta
        ]);
    });

    it('should filter by part of the name ignoring case and surrounding spaces', function() {
        this.goToUrl('/administration/manufacturers?name=%20AC%20');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.acme, this.acmeLabs]);
    });

    it('should filter inactive manufacturers by the active param from the URL', function() {
        this.goToUrl('/administration/manufacturers?active=false');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.acmeLabs]);
    });

    it('should filter by the unknown country', function() {
        this.goToUrl('/administration/manufacturers?countryCode=ZZ');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.zeta]);
    });

    it('should combine the filters', function() {
        this.goToUrl('/administration/manufacturers?countryCode=US&active=true');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.acme, this.bocs]);
    });

    it('should register the filtered list for paging in the browser', function() {
        this.goToUrl('/administration/manufacturers?page=1&size=2');

        expect(this.getResolvedValue('manufacturers')).toEqual([
            this.acme, this.acmeLabs, this.bocs, this.zeta
        ]);

        expect(this.paginationService.getPage()).toBe(1);
        expect(this.paginationService.getSize()).toBe(2);
        expect(this.paginationService.getTotalItems()).toBe(4);
        expect(this.paginationService.isExternalPagination()).toBe(false);
    });

    it('should filter the cached list the same way offline', function() {
        spyOn(this.offlineService, 'isOffline').andReturn(true);

        this.goToUrl('/administration/manufacturers?name=ac&active=true');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.acme]);
        expect(this.ManufacturerResource.prototype.query).not.toHaveBeenCalled();
    });

    it('should tell an offline user the list was never cached instead of showing it empty', function() {
        spyOn(this.offlineService, 'isOffline').andReturn(true);
        this.ManufacturerResource.prototype.getAll.andReturn(this.$q.resolve([]));

        this.goToUrl('/administration/manufacturers');

        expect(this.alertService.error).toHaveBeenCalledWith('referencedataManufacturer.notCachedOfflineError');
        expect(this.$state.current.name).not.toEqual('openlmis.administration.manufacturers');
    });

    it('should show an empty list online without an alert', function() {
        this.ManufacturerResource.prototype.getAll.andReturn(this.$q.resolve([]));

        this.goToUrl('/administration/manufacturers');

        expect(this.alertService.error).not.toHaveBeenCalled();
        expect(this.getResolvedValue('manufacturers')).toEqual([]);
    });

    it('should read manufacturers the cache stored wrapped after a save', function() {
        spyOn(this.offlineService, 'isOffline').andReturn(true);
        this.ManufacturerResource.prototype.getAll.andReturn(this.$q.resolve([
            this.zeta,
            {
                id: this.acme.id,
                object: this.acme
            },
            {
                id: this.bocs.id,
                _rev: '2-a',
                object: {
                    _id: this.bocs.id,
                    object: this.bocs
                }
            }
        ]));

        this.goToUrl('/administration/manufacturers');

        expect(this.getResolvedValue('manufacturers')).toEqual([this.acme, this.bocs, this.zeta]);
    });
});
