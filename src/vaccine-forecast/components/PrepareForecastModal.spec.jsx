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

import PrepareForecastModal from './PrepareForecastModal';

describe('PrepareForecastModal', function() {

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

    function setValue(element, value) {
        var prototype = {
            SELECT: HTMLSelectElement.prototype,
            TEXTAREA: HTMLTextAreaElement.prototype
        }[element.tagName] || HTMLInputElement.prototype;
        act(function() {
            Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
            element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', {
                bubbles: true
            }));
        });
    }

    function errors() {
        return Array.prototype.slice.call(container.querySelectorAll('.invalid-name'))
            .map(function(element) {
                return element.textContent;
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


    var prepare;

    beforeEach(function() {
        prepare = {
            values: {
                facilityId: 'n007',
                programId: '',
                targetYear: '2027',
                catchmentPopulation: ''
            },
            errors: {},
            formError: null,
            facilities: [{
                id: 'n007',
                name: 'Lurio'
            }],
            programs: [{
                id: 'epi',
                name: 'EPI'
            }],
            change: jasmine.createSpy('change'),
            submit: jasmine.createSpy('submit'),
            close: jasmine.createSpy('close')
        };
    });

    it('should show the values and pass every change on by field name', function() {
        render(<PrepareForecastModal prepare={prepare} formatMessage={formatMessage} />);

        expect(container.querySelector('#vaccineForecastPrepare-facilityId').value).toEqual('n007');
        expect(container.querySelector('#vaccineForecastPrepare-targetYear').value).toEqual('2027');

        setValue(container.querySelector('#vaccineForecastPrepare-programId'), 'epi');
        setValue(container.querySelector('#vaccineForecastPrepare-catchmentPopulation'), '1,5');

        expect(prepare.change).toHaveBeenCalledWith('programId', 'epi');
        expect(prepare.change).toHaveBeenCalledWith('catchmentPopulation', '1,5');
    });

    it('should show a client error by key, an API error by message, and the form error', function() {
        prepare.errors = {
            targetYear: {
                key: 'vaccineForecast.error.range',
                params: {
                    min: '1900',
                    max: '2999'
                }
            },
            catchmentPopulation: {
                message: 'catchmentPopulation is required'
            }
        };
        prepare.formError = 'already exists';

        render(<PrepareForecastModal prepare={prepare} formatMessage={formatMessage} />);

        expect(errors()).toEqual([
            'already exists',
            'vaccineForecast.error.range{"min":"1900","max":"2999"}',
            'catchmentPopulation is required'
        ]);
    });

    it('should leave only the catchment population editable when preparing a forecast again', function() {
        render(<PrepareForecastModal prepare={prepare} fixed formatMessage={formatMessage} />);

        expect(container.querySelector('#vaccineForecastPrepare-facilityId').disabled).toBe(true);
        expect(container.querySelector('#vaccineForecastPrepare-programId').disabled).toBe(true);
        expect(container.querySelector('#vaccineForecastPrepare-targetYear').disabled).toBe(true);
        expect(container.querySelector('#vaccineForecastPrepare-catchmentPopulation').disabled).toBe(false);
    });

    it('should submit and cancel', function() {
        render(<PrepareForecastModal prepare={prepare} formatMessage={formatMessage} />);

        click(button('vaccineForecast.prepare'));
        click(button('vaccineForecast.cancel'));

        expect(prepare.submit).toHaveBeenCalled();
        expect(prepare.close).toHaveBeenCalled();
    });
});
