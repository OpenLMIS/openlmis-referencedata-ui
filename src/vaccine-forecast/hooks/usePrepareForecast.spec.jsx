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

import usePrepareForecast from './usePrepareForecast';

describe('usePrepareForecast', function() {

    var $q, $rootScope, $state, container, forecastService, loadingModalService, referenceData, current;

    function Harness() {
        current = usePrepareForecast({
            forecastService: forecastService,
            loadingModalService: loadingModalService,
            referenceData: referenceData,
            $state: $state,
            formatMessage: function(key) {
                return 'translated ' + key;
            }
        });
        return null;
    }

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

    function fill(values) {
        Object.keys(values).forEach(function(name) {
            run(function() {
                current.change(name, values[name]);
            });
        });
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        forecastService = jasmine.createSpyObj('vaccineForecastService', ['prepare']);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);
        $state = jasmine.createSpyObj('$state', ['go']);

        referenceData = {
            permissions: [
                {
                    right: 'VACCINE_FORECAST_PREPARE',
                    facilityId: 'n007',
                    programId: 'epi'
                },
                {
                    right: 'VACCINE_FORECAST_PREPARE',
                    facilityId: 'n008',
                    programId: 'fp'
                },
                {
                    right: 'VACCINE_FORECAST_SUBMIT',
                    facilityId: 'n009',
                    programId: 'epi'
                }
            ],
            facilities: [
                {
                    id: 'n007',
                    name: 'Lurio'
                },
                {
                    id: 'n008',
                    name: 'Cuamba'
                },
                {
                    id: 'n009',
                    name: 'Other'
                }
            ],
            programs: [
                {
                    id: 'epi',
                    name: 'EPI'
                },
                {
                    id: 'fp',
                    name: 'Family Planning'
                }
            ]
        };

        container = document.createElement('div');
        document.body.appendChild(container);
        act(function() {
            ReactDOM.render(<Harness />, container);
        });
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should be closed until opened, and open on next year with no catchment', function() {
        expect(current.values).toBeNull();

        run(function() {
            current.open();
        });

        expect(current.values).toEqual({
            facilityId: '',
            programId: '',
            targetYear: String(new Date().getFullYear() + 1),
            catchmentPopulation: ''
        });
    });

    it('should open on the values of a forecast to prepare again', function() {
        run(function() {
            current.open({
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2026,
                catchmentPopulation: 12000
            });
        });

        expect(current.values).toEqual({
            facilityId: 'n007',
            programId: 'epi',
            targetYear: '2026',
            catchmentPopulation: '12000'
        });

        expect(current.programs.map(function(program) {
            return program.id;
        })).toEqual(['epi']);
    });

    it('should open with an empty catchment for a forecast without one', function() {
        run(function() {
            current.open({
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2026,
                catchmentPopulation: null
            });
        });

        expect(current.values.catchmentPopulation).toEqual('');
    });

    it('should offer the facilities of the prepare right, and the programs of the chosen facility', function() {
        run(function() {
            current.open();
        });

        expect(current.facilities.map(function(facility) {
            return facility.id;
        })).toEqual(['n007', 'n008']);

        expect(current.programs).toEqual([]);

        fill({
            facilityId: 'n008'
        });

        expect(current.programs.map(function(program) {
            return program.id;
        })).toEqual(['fp']);
    });

    it('should clear a program the newly chosen facility does not have', function() {
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi'
        });
        fill({
            facilityId: 'n008'
        });

        expect(current.values.programId).toEqual('');
    });

    it('should send nothing while a client check fails', function() {
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi',
            catchmentPopulation: '1.5'
        });

        run(function() {
            current.submit();
        });

        expect(forecastService.prepare).not.toHaveBeenCalled();
        expect(current.errors.catchmentPopulation.key).toEqual('vaccineForecast.error.integer');
    });

    it('should prepare and open the forecast with its products without a setting', function() {
        var withoutSetting = [{
            id: 'p',
            productCode: 'C1',
            fullProductName: 'No setting'
        }];
        forecastService.prepare.andReturn($q.resolve({
            id: 'forecast-id',
            productsWithoutSetting: withoutSetting
        }));
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi',
            catchmentPopulation: ''
        });

        run(function() {
            current.submit();
        });

        expect(forecastService.prepare).toHaveBeenCalledWith({
            facilityId: 'n007',
            programId: 'epi',
            targetYear: new Date().getFullYear() + 1,
            catchmentPopulation: null
        });

        expect($state.go).toHaveBeenCalledWith('openlmis.vaccineForecasting.forecast', {
            id: 'forecast-id',
            productsWithoutSetting: withoutSetting
        }, {
            reload: 'openlmis.vaccineForecasting.forecast'
        });

        expect(current.values).toBeNull();
        expect(loadingModalService.close).toHaveBeenCalled();
    });

    it('should show a missing catchment population under its field and keep the values', function() {
        forecastService.prepare.andReturn($q.reject({
            data: {
                messageKey: 'buq.error.forecast.catchmentPopulation.required',
                message: 'catchmentPopulation is required'
            }
        }));
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi'
        });

        run(function() {
            current.submit();
        });

        expect(current.errors).toEqual({
            catchmentPopulation: {
                message: 'catchmentPopulation is required'
            }
        });

        expect(current.values.facilityId).toEqual('n007');
        expect($state.go).not.toHaveBeenCalled();
        expect(loadingModalService.close).toHaveBeenCalled();
    });

    it('should show a forecast that cannot be prepared again above the form', function() {
        forecastService.prepare.andReturn($q.reject({
            data: {
                messageKey: 'buq.error.forecast.notDraft',
                message: 'already exists with status SUBMITTED'
            }
        }));
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi'
        });

        run(function() {
            current.submit();
        });

        expect(current.formError).toEqual('already exists with status SUBMITTED');
        expect(current.errors).toEqual({});
    });

    it('should show a translated fallback when the API gives no message', function() {
        forecastService.prepare.andReturn($q.reject({
            status: 500
        }));
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi'
        });

        run(function() {
            current.submit();
        });

        expect(current.formError).toEqual('translated vaccineForecast.error.unknown');
    });

    it('should clear old errors before sending again', function() {
        forecastService.prepare.andReturn($q.reject({
            data: {
                messageKey: 'buq.error.forecast.notDraft',
                message: 'N'
            }
        }));
        run(function() {
            current.open();
        });
        fill({
            facilityId: 'n007',
            programId: 'epi'
        });
        run(function() {
            current.submit();
        });

        var deferred = $q.defer();
        forecastService.prepare.andReturn(deferred.promise);
        run(function() {
            current.submit();
        });

        expect(current.formError).toBeNull();
    });
});
