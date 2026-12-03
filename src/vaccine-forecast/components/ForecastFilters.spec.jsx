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

import ForecastFilters from './ForecastFilters';

describe('ForecastFilters', function() {

    var container;

    function formatMessage(key, params) {
        return params ? key + JSON.stringify(params) : key;
    }

    function render(element) {
        act(function() {
            ReactDOM.render(element, container);
        });
    }

    function button(text) {
        return Array.prototype.slice.call(container.querySelectorAll('button'))
            .filter(function(candidate) {
                return candidate.textContent.trim() === text;
            })[0];
    }

    function click(element) {
        act(function() {
            element.dispatchEvent(new MouseEvent('click', {
                bubbles: true
            }));
        });
    }

    beforeEach(function() {
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    var list, onPrepare;

    function setValue(element, value) {
        var prototype = element.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        act(function() {
            Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
            element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', {
                bubbles: true
            }));
        });
    }

    function renderFilters(canPrepare) {
        render(<ForecastFilters list={list} canPrepare={canPrepare} onPrepare={onPrepare}
            formatMessage={formatMessage} />);
    }

    beforeEach(function() {
        onPrepare = jasmine.createSpy('onPrepare');
        list = {
            filters: {
                facilityId: '',
                programId: 'epi',
                targetYear: '',
                status: ['DRAFT']
            },
            facilities: [{
                id: 'n007',
                name: 'Lurio'
            }],
            programs: [{
                id: 'epi',
                name: 'EPI'
            }],
            setFilter: jasmine.createSpy('setFilter'),
            search: jasmine.createSpy('search')
        };
    });

    it('should show the filters set, with every status to choose from', function() {
        renderFilters(false);

        expect(container.querySelector('#vaccineForecastFilter-programId').value).toEqual('epi');
        expect(container.querySelector('#vaccineForecastFilter-status').value).toEqual('DRAFT');
        expect(container.querySelector('#vaccineForecastFilter-status').options.length).toBe(7);
    });

    it('should keep the status as a list, empty for all', function() {
        renderFilters(false);

        setValue(container.querySelector('#vaccineForecastFilter-status'), 'APPROVED');

        expect(list.setFilter).toHaveBeenCalledWith('status', ['APPROVED']);

        setValue(container.querySelector('#vaccineForecastFilter-status'), '');

        expect(list.setFilter).toHaveBeenCalledWith('status', []);
    });

    it('should pass the facility on, and only the digits of the year', function() {
        renderFilters(false);

        setValue(container.querySelector('#vaccineForecastFilter-facilityId'), 'n007');
        setValue(container.querySelector('#vaccineForecastFilter-targetYear'), ' 2027 ');

        expect(list.setFilter).toHaveBeenCalledWith('facilityId', 'n007');
        expect(list.setFilter).toHaveBeenCalledWith('targetYear', '2027');

        setValue(container.querySelector('#vaccineForecastFilter-targetYear'), '2026a');

        expect(list.setFilter).toHaveBeenCalledWith('targetYear', '2026');
    });

    it('should search, and offer prepare only to a user who may prepare', function() {
        renderFilters(false);
        click(button('vaccineForecast.search'));

        expect(list.search).toHaveBeenCalled();
        expect(button('vaccineForecast.prepare')).toBeUndefined();

        renderFilters(true);
        click(button('vaccineForecast.prepare'));

        expect(onPrepare).toHaveBeenCalled();
    });
});
