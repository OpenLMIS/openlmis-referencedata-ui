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

import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';

import { useApprovalList, useForecastList, useForecastReferenceData } from './useForecastLists';

describe('useForecastLists', function() {

    var $q, $rootScope, container, forecastService, facilityService, programService, loadingModalService,
        loadPermissions, current;

    function flush() {
        act(function() {
            $rootScope.$apply();
        });
    }

    function run(action) {
        act(function() {
            action();
        });
        flush();
    }

    // The reference data arrives in one digest, and the first search it starts in the next.
    function render(Harness, props) {
        act(function() {
            ReactDOM.render(<Harness {...props} />, container);
        });
        flush();
        flush();
    }

    function services() {
        return {
            $q: $q,
            forecastService: forecastService,
            facilityService: facilityService,
            programService: programService,
            loadPermissions: loadPermissions,
            loadingModalService: loadingModalService
        };
    }

    function ListHarness(props) {
        var referenceData = useForecastReferenceData(services());
        current = useForecastList(angular.extend(services(), {
            referenceData: referenceData,
            initialFilters: props.initialFilters
        }));
        return null;
    }

    function ApprovalHarness(props) {
        var referenceData = useForecastReferenceData(services());
        current = useApprovalList(angular.extend(services(), {
            referenceData: referenceData,
            initialProgramId: props.initialProgramId
        }));
        return null;
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        forecastService = jasmine.createSpyObj('vaccineForecastService', ['search', 'getForApproval']);
        facilityService = jasmine.createSpyObj('facilityService', ['getAllMinimal']);
        programService = jasmine.createSpyObj('programService', ['getAll']);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);
        loadPermissions = jasmine.createSpy('loadPermissions');

        loadPermissions.andReturn($q.resolve([
            {
                right: 'VACCINE_FORECAST_PREPARE',
                facilityId: 'n007',
                programId: 'epi'
            },
            {
                right: 'VACCINE_FORECAST_APPROVE',
                facilityId: 'd001',
                programId: 'epi'
            },
            {
                right: 'VACCINE_FORECAST_APPROVE',
                facilityId: 'd001',
                programId: 'fp'
            }
        ]));
        facilityService.getAllMinimal.andReturn($q.resolve([
            {
                id: 'd001',
                name: 'Depot'
            },
            {
                id: 'n007',
                name: 'Lurio'
            },
            {
                id: 'x',
                name: 'Elsewhere'
            }
        ]));
        programService.getAll.andReturn($q.resolve([
            {
                id: 'epi',
                name: 'EPI'
            },
            {
                id: 'fp',
                name: 'Family Planning'
            },
            {
                id: 'arv',
                name: 'ARV'
            }
        ]));
        forecastService.search.andReturn($q.resolve([
            {
                id: 'f2026',
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2026,
                status: 'APPROVED'
            },
            {
                id: 'f2027',
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2027,
                status: 'DRAFT'
            }
        ]));

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    describe('useForecastList', function() {

        it('should offer the facilities and programs of any forecast right', function() {
            render(ListHarness);

            expect(current.facilities.map(function(facility) {
                return facility.id;
            })).toEqual(['d001', 'n007']);

            expect(current.programs.map(function(program) {
                return program.id;
            })).toEqual(['epi', 'fp']);
        });

        it('should search once the reference data is loaded, newest year first, with names', function() {
            render(ListHarness);

            expect(forecastService.search.callCount).toBe(1);
            expect(current.forecasts.map(function(forecast) {
                return forecast.id;
            })).toEqual(['f2027', 'f2026']);

            expect(current.forecasts[0].facilityName).toEqual('Lurio');
            expect(current.forecasts[0].programName).toEqual('EPI');
        });

        it('should search with the filters that are set', function() {
            render(ListHarness);

            run(function() {
                current.setFilter('programId', 'epi');
            });
            run(function() {
                current.setFilter('status', ['DRAFT']);
            });
            run(function() {
                current.search();
            });

            expect(forecastService.search.mostRecentCall.args[0]).toEqual({
                facilityId: '',
                programId: 'epi',
                targetYear: '',
                status: ['DRAFT']
            });
        });

        it('should start on the filters it was given, as after Back from a forecast', function() {
            var filters = {
                facilityId: 'n007',
                programId: 'epi',
                targetYear: '2027',
                status: ['DRAFT']
            };

            render(ListHarness, {
                initialFilters: filters
            });

            expect(current.filters).toEqual(filters);
            expect(forecastService.search.mostRecentCall.args[0]).toEqual(filters);
        });

        it('should drop the answer of a search that a newer one has replaced', function() {
            var older = $q.defer(),
                newer = $q.defer();
            render(ListHarness);
            forecastService.search.andReturn(older.promise);
            run(function() {
                current.search();
            });
            forecastService.search.andReturn(newer.promise);
            run(function() {
                current.search();
            });

            newer.resolve([{
                id: 'newer',
                facilityId: 'n007',
                targetYear: 2027
            }]);
            flush();
            older.resolve([{
                id: 'older',
                facilityId: 'n007',
                targetYear: 2026
            }]);
            flush();

            expect(current.forecasts.map(function(forecast) {
                return forecast.id;
            })).toEqual(['newer']);
        });

        it('should keep the loading modal open until the list is back', function() {
            var deferred = $q.defer();
            render(ListHarness);
            forecastService.search.andReturn(deferred.promise);
            loadingModalService.close.reset();

            run(function() {
                current.search();
            });

            expect(loadingModalService.close).not.toHaveBeenCalled();

            deferred.resolve([]);
            flush();

            expect(loadingModalService.close).toHaveBeenCalled();
            expect(current.forecasts).toEqual([]);
        });

        it('should name a facility or program it cannot find by its id', function() {
            forecastService.search.andReturn($q.resolve([{
                id: 'f',
                facilityId: 'gone',
                programId: 'gone-program',
                targetYear: 2027
            }]));

            render(ListHarness);

            expect(current.forecasts[0].facilityName).toEqual('gone');
            expect(current.forecasts[0].programName).toEqual('gone-program');
        });
    });

    describe('useApprovalList', function() {

        it('should offer only the programs of the approve right, and load nothing before one is chosen', function() {
            render(ApprovalHarness);

            expect(current.programs.map(function(program) {
                return program.id;
            })).toEqual(['epi', 'fp']);

            expect(forecastService.getForApproval).not.toHaveBeenCalled();
            expect(current.forecasts).toEqual([]);
        });

        it('should list the forecasts waiting in the chosen program, with facility names', function() {
            forecastService.getForApproval.andReturn($q.resolve([{
                id: 'f',
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2027,
                status: 'AUTHORIZED'
            }]));
            render(ApprovalHarness);

            run(function() {
                current.setProgramId('epi');
            });

            expect(forecastService.getForApproval).toHaveBeenCalledWith('epi');
            expect(current.programId).toEqual('epi');
            expect(current.forecasts[0].facilityName).toEqual('Lurio');
        });

        it('should say when the reference data is in', function() {
            var facilities = $q.defer();
            facilityService.getAllMinimal.andReturn(facilities.promise);

            render(ApprovalHarness);

            expect(current.loaded).toBe(false);

            facilities.resolve([]);
            flush();

            expect(current.loaded).toBe(true);
        });

        it('should leave the program cleared when the user clears the only one', function() {
            loadPermissions.andReturn($q.resolve([{
                right: 'VACCINE_FORECAST_APPROVE',
                facilityId: 'd001',
                programId: 'epi'
            }]));
            forecastService.getForApproval.andReturn($q.resolve([]));
            render(ApprovalHarness);
            flush();

            run(function() {
                current.setProgramId('');
            });
            flush();

            expect(current.programId).toEqual('');
        });

        it('should keep the program it was given over the only one the user approves in', function() {
            loadPermissions.andReturn($q.resolve([{
                right: 'VACCINE_FORECAST_APPROVE',
                facilityId: 'd001',
                programId: 'epi'
            }]));
            forecastService.getForApproval.andReturn($q.resolve([]));

            render(ApprovalHarness, {
                initialProgramId: 'fp'
            });
            flush();

            expect(current.programId).toEqual('fp');
            expect(forecastService.getForApproval).not.toHaveBeenCalledWith('epi');
        });

        it('should choose the only program the user approves in', function() {
            loadPermissions.andReturn($q.resolve([{
                right: 'VACCINE_FORECAST_APPROVE',
                facilityId: 'd001',
                programId: 'epi'
            }]));
            forecastService.getForApproval.andReturn($q.resolve([]));

            render(ApprovalHarness);
            flush();

            expect(current.programId).toEqual('epi');
            expect(forecastService.getForApproval).toHaveBeenCalledWith('epi');
        });

        it('should start on the program it was given, as after an approval', function() {
            forecastService.getForApproval.andReturn($q.resolve([{
                id: 'f',
                facilityId: 'n007'
            }]));

            render(ApprovalHarness, {
                initialProgramId: 'epi'
            });

            expect(current.programId).toEqual('epi');
            expect(forecastService.getForApproval).toHaveBeenCalledWith('epi');
            expect(current.forecasts.length).toBe(1);
            expect(current.forecasts[0].facilityName).toEqual('Lurio');
        });

        it('should name the facilities even when the list comes back before them', function() {
            var facilities = $q.defer();
            facilityService.getAllMinimal.andReturn(facilities.promise);
            forecastService.getForApproval.andReturn($q.resolve([{
                id: 'f',
                facilityId: 'n007'
            }]));

            render(ApprovalHarness, {
                initialProgramId: 'epi'
            });

            expect(current.forecasts[0].facilityName).toEqual('n007');

            facilities.resolve([{
                id: 'n007',
                name: 'Lurio'
            }]);
            flush();

            expect(current.forecasts[0].facilityName).toEqual('Lurio');
        });

        it('should drop the answer for a program that is no longer chosen', function() {
            var first = $q.defer(),
                second = $q.defer();
            forecastService.getForApproval.andCallFake(function(programId) {
                return programId === 'epi' ? first.promise : second.promise;
            });
            render(ApprovalHarness);

            run(function() {
                current.setProgramId('epi');
            });
            run(function() {
                current.setProgramId('fp');
            });
            second.resolve([{
                id: 'fp-forecast',
                facilityId: 'd001'
            }]);
            flush();
            first.resolve([{
                id: 'epi-forecast',
                facilityId: 'n007'
            }]);
            flush();

            expect(current.forecasts.map(function(forecast) {
                return forecast.id;
            })).toEqual(['fp-forecast']);
        });

        it('should empty the list when the program is cleared', function() {
            forecastService.getForApproval.andReturn($q.resolve([{
                id: 'f',
                facilityId: 'n007'
            }]));
            render(ApprovalHarness);

            run(function() {
                current.setProgramId('epi');
            });
            run(function() {
                current.setProgramId('');
            });

            expect(current.forecasts).toEqual([]);
            expect(forecastService.getForApproval.callCount).toBe(1);
        });
    });
});
