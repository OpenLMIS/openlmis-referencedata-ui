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

import useForecastingSettings from './useForecastingSettings';

describe('useForecastingSettings', function() {

    var $q, $rootScope, container, service, loadingModalService, current, program, settings;

    function Harness(props) {
        current = useForecastingSettings(props.args);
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
    }

    function render(selectedProgram) {
        act(function() {
            ReactDOM.render(<Harness args={{
                service: service,
                $q: $q,
                loadingModalService: loadingModalService,
                formatMessage: function(key) {
                    return key;
                },
                program: selectedProgram
            }} />, container);
        });
        flush();
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        service = jasmine.createSpyObj('adminVaccineForecastingService', [
            'getForecastingSettings', 'getProgramOrderables', 'getPopulationSegments',
            'createForecastingSetting', 'updateForecastingSetting', 'removeForecastingSetting'
        ]);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);

        program = {
            id: 'program-id',
            code: 'PRG004'
        };
        settings = [{
            id: 'setting-id',
            programId: 'program-id',
            orderableId: 'bcg-id',
            populationSegmentId: 'segment-id',
            dosesPerTarget: 1,
            coveragePercentage: 95,
            wastagePercentage: 50,
            bufferMonths: 1.5
        }];

        service.getForecastingSettings.andReturn($q.resolve(settings));
        service.getProgramOrderables.andReturn($q.resolve([{
            id: 'bcg-id',
            productCode: 'C100',
            fullProductName: 'BCG'
        }, {
            id: 'penta-id',
            productCode: 'A200',
            fullProductName: 'Pentavalent'
        }]));
        service.getPopulationSegments.andReturn($q.resolve([{
            id: 'segment-id',
            name: 'Children below 1'
        }]));
        service.createForecastingSetting.andReturn($q.resolve({}));
        service.updateForecastingSetting.andReturn($q.resolve({}));
        service.removeForecastingSetting.andReturn($q.resolve());

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should load nothing without a program', function() {
        render(undefined);

        expect(current.settings).toEqual([]);
        expect(service.getForecastingSettings).not.toHaveBeenCalled();
        expect(loadingModalService.open).not.toHaveBeenCalled();
    });

    it('should load the settings, products and segments of the program', function() {
        render(program);

        expect(service.getForecastingSettings).toHaveBeenCalledWith('program-id');
        expect(service.getProgramOrderables).toHaveBeenCalledWith('PRG004');
        expect(current.settings).toEqual(settings);
        expect(loadingModalService.close).toHaveBeenCalled();
    });

    it('should name products and segments, and fall back to their ids', function() {
        render(program);

        expect(current.productLabel('bcg-id')).toEqual('C100 - BCG');
        expect(current.productLabel('unknown-id')).toEqual('unknown-id');
        expect(current.segmentName('segment-id')).toEqual('Children below 1');
        expect(current.segmentName('unknown-id')).toEqual('unknown-id');
    });

    it('should reload when another program is selected', function() {
        var otherSettings = [{
            id: 'other-setting-id',
            programId: 'other-program-id'
        }];
        service.getForecastingSettings.andCallFake(function(programId) {
            return $q.resolve(programId === 'program-id' ? settings : otherSettings);
        });
        render(program);

        render({
            id: 'other-program-id',
            code: 'PRG001'
        });

        expect(service.getForecastingSettings).toHaveBeenCalledWith('other-program-id');
        expect(service.getProgramOrderables).toHaveBeenCalledWith('PRG001');
        expect(current.settings).toEqual(otherSettings);
    });

    it('should offer the products sorted by label and the segments', function() {
        render(program);

        expect(current.fields[0].options).toEqual([{
            value: 'penta-id',
            label: 'A200 - Pentavalent'
        }, {
            value: 'bcg-id',
            label: 'C100 - BCG'
        }]);
        expect(current.fields[1].options).toEqual([{
            value: 'segment-id',
            label: 'Children below 1'
        }]);
        expect(current.fields.map(function(field) {
            return field.name;
        })).toEqual(['orderableId', 'populationSegmentId', 'dosesPerTarget', 'coveragePercentage',
            'wastagePercentage', 'bufferMonths']);
        expect(current.fields[5].required).toBe(true);
    });

    it('should start a new setting in the program with a buffer of one month', function() {
        render(program);

        run(function() {
            current.addSetting();
        });

        expect(current.editor.values).toEqual({
            programId: 'program-id',
            bufferMonths: '1'
        });
    });

    it('should create a setting in the program and reload the list', function() {
        render(program);
        run(function() {
            current.addSetting();
        });
        [['orderableId', 'penta-id'], ['populationSegmentId', 'segment-id'], ['dosesPerTarget', '3'],
            ['coveragePercentage', '90'], ['wastagePercentage', '10']].forEach(function(change) {
            run(function() {
                current.editor.change(change[0], change[1]);
            });
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.createForecastingSetting).toHaveBeenCalledWith({
            programId: 'program-id',
            orderableId: 'penta-id',
            populationSegmentId: 'segment-id',
            dosesPerTarget: 3,
            coveragePercentage: 90,
            wastagePercentage: 10,
            bufferMonths: 1
        });
        expect(service.getForecastingSettings.callCount).toBe(2);
    });

    it('should keep the program of an edited setting', function() {
        render({
            id: 'other-program-id',
            code: 'PRG001'
        });
        run(function() {
            current.editor.open(settings[0]);
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.updateForecastingSetting).toHaveBeenCalledWith({
            id: 'setting-id',
            programId: 'program-id',
            orderableId: 'bcg-id',
            populationSegmentId: 'segment-id',
            dosesPerTarget: 1,
            coveragePercentage: 95,
            wastagePercentage: 50,
            bufferMonths: 1.5
        });
    });

    it('should put a taken commodity type under the product', function() {
        service.updateForecastingSetting.andCallFake(function() {
            return $q.reject({
                data: {
                    messageKey: 'buq.error.forecastingSetting.commodityType.taken',
                    message: 'Taken.'
                }
            });
        });
        render(program);
        run(function() {
            current.editor.open(settings[0]);
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(current.editor.errors.orderableId).toEqual({
            message: 'Taken.'
        });
    });

    it('should delete a setting and reload the list', function() {
        render(program);
        run(function() {
            current.deletion.open(settings[0]);
        });

        run(function() {
            current.deletion.confirm();
        });
        flush();

        expect(service.removeForecastingSetting).toHaveBeenCalledWith(settings[0]);
        expect(service.getForecastingSettings.callCount).toBe(2);
    });
});
