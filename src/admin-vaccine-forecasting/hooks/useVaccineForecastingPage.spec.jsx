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

import useVaccineForecastingPage from './useVaccineForecastingPage';

describe('useVaccineForecastingPage', function() {

    var $rootScope, container, programService, current;

    function Harness(props) {
        current = useVaccineForecastingPage(props.programService);
        return null;
    }

    function run(action) {
        act(function() {
            action();
        });
    }

    function keyDown(key) {
        return {
            key: key,
            preventDefault: jasmine.createSpy('preventDefault')
        };
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']),
            $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        programService = jasmine.createSpyObj('programService', ['getAll']);
        programService.getAll.andReturn($q.resolve([{
            id: 'program-id',
            code: 'PRG004',
            name: 'EPI'
        }]));

        container = document.createElement('div');
        document.body.appendChild(container);
        act(function() {
            ReactDOM.render(<Harness programService={programService} />, container);
        });
        act(function() {
            $rootScope.$apply();
        });
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should open on the population segments without a program', function() {
        expect(current.tabs.map(function(tab) {
            return tab.name;
        })).toEqual(['segments', 'settings', 'supplyRatios']);
        expect(current.currentTab).toEqual('segments');
        expect(current.programId).toEqual('');
        expect(current.program).toBeUndefined();
    });

    it('should load every program', function() {
        expect(current.programs).toEqual([{
            id: 'program-id',
            code: 'PRG004',
            name: 'EPI'
        }]);
    });

    it('should switch tabs', function() {
        run(function() {
            current.selectTab('settings');
        });

        expect(current.currentTab).toEqual('settings');
    });

    it('should resolve the selected program', function() {
        run(function() {
            current.selectProgram('program-id');
        });

        expect(current.programId).toEqual('program-id');
        expect(current.program.code).toEqual('PRG004');
    });

    it('should switch tabs with Enter and Space only', function() {
        var space = keyDown(' '),
            tab = keyDown('Tab');

        run(function() {
            current.onTabKeyDown(keyDown('Enter'), 'settings');
        });

        expect(current.currentTab).toEqual('settings');

        run(function() {
            current.onTabKeyDown(space, 'supplyRatios');
        });

        expect(current.currentTab).toEqual('supplyRatios');
        expect(space.preventDefault).toHaveBeenCalled();

        run(function() {
            current.onTabKeyDown(tab, 'segments');
        });

        expect(current.currentTab).toEqual('supplyRatios');
        expect(tab.preventDefault).not.toHaveBeenCalled();
    });
});
