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

import usePopulationSegments from './usePopulationSegments';

describe('usePopulationSegments', function() {

    var $q, $rootScope, container, service, loadingModalService, current, segments;

    function Harness(props) {
        current = usePopulationSegments(props.args);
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

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        service = jasmine.createSpyObj('adminVaccineForecastingService', [
            'getPopulationSegments', 'createPopulationSegment', 'updatePopulationSegment', 'removePopulationSegment'
        ]);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);
        segments = [{
            id: 'segment-id',
            code: 'CHB1',
            name: 'Children below 1',
            description: null,
            populationPercentage: 3.5
        }];
        service.getPopulationSegments.andReturn($q.resolve(segments));
        service.createPopulationSegment.andReturn($q.resolve({}));
        service.updatePopulationSegment.andReturn($q.resolve({}));
        service.removePopulationSegment.andReturn($q.resolve());

        container = document.createElement('div');
        document.body.appendChild(container);
        act(function() {
            ReactDOM.render(<Harness args={{
                service: service,
                loadingModalService: loadingModalService,
                formatMessage: function(key) {
                    return key;
                }
            }} />, container);
        });
        flush();
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should load the segments behind the loading modal', function() {
        expect(current.segments).toEqual(segments);
        expect(loadingModalService.open).toHaveBeenCalled();
        expect(loadingModalService.close).toHaveBeenCalled();
    });

    it('should describe the form fields', function() {
        expect(current.fields.map(function(field) {
            return [field.name, field.type, !!field.required];
        })).toEqual([
            ['code', 'text', true],
            ['name', 'text', true],
            ['populationPercentage', 'number', true],
            ['description', 'textarea', false]
        ]);
        expect(current.fields[0].maxLength).toBe(50);
        expect(current.fields[1].maxLength).toBe(255);
    });

    it('should create a new segment and reload the list', function() {
        run(function() {
            current.editor.open({});
        });
        run(function() {
            current.editor.change('code', 'QA');
        });
        run(function() {
            current.editor.change('name', 'QA segment');
        });
        run(function() {
            current.editor.change('populationPercentage', '1.5');
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.createPopulationSegment).toHaveBeenCalledWith({
            code: 'QA',
            name: 'QA segment',
            description: null,
            populationPercentage: 1.5
        });
        expect(service.getPopulationSegments.callCount).toBe(2);
    });

    it('should keep the loading modal open until the reloaded list is back', function() {
        var reload = $q.defer();
        service.getPopulationSegments.andReturn(reload.promise);
        run(function() {
            current.editor.open(segments[0]);
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.getPopulationSegments.callCount).toBe(2);
        expect(loadingModalService.close.callCount).toBe(1);

        reload.resolve(segments);
        flush();

        expect(loadingModalService.close.callCount).toBe(3);
    });

    it('should update a segment by its id', function() {
        run(function() {
            current.editor.open(segments[0]);
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.updatePopulationSegment).toHaveBeenCalledWith({
            id: 'segment-id',
            code: 'CHB1',
            name: 'Children below 1',
            description: null,
            populationPercentage: 3.5
        });
    });

    it('should put a duplicated code under the code', function() {
        service.createPopulationSegment.andCallFake(function() {
            return $q.reject({
                data: {
                    messageKey: 'buq.error.populationSegment.code.duplicated',
                    message: 'Duplicated.'
                }
            });
        });
        run(function() {
            current.editor.open({
                code: 'CHB1',
                name: 'Copy',
                populationPercentage: '1'
            });
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(current.editor.errors.code).toEqual({
            message: 'Duplicated.'
        });
    });

    it('should delete a segment and reload the list', function() {
        run(function() {
            current.deletion.open(segments[0]);
        });

        run(function() {
            current.deletion.confirm();
        });
        flush();

        expect(service.removePopulationSegment).toHaveBeenCalledWith(segments[0]);
        expect(service.getPopulationSegments.callCount).toBe(2);
    });
});
