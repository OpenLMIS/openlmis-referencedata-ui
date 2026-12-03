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

import RejectForecastModal from './RejectForecastModal';

describe('RejectForecastModal', function() {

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


    var rejection, reasons;

    beforeEach(function() {
        rejection = {
            values: {
                rejectionReasonIds: ['r2'],
                generalComments: ''
            },
            errors: {},
            toggleReason: jasmine.createSpy('toggleReason'),
            setComments: jasmine.createSpy('setComments'),
            submit: jasmine.createSpy('submit'),
            close: jasmine.createSpy('close')
        };
        reasons = [{
            id: 'r1',
            name: 'incorrect form'
        }, {
            id: 'r2',
            name: 'wrong year'
        }];
    });

    it('should check the chosen reasons and toggle a reason when clicked', function() {
        render(<RejectForecastModal rejection={rejection} reasons={reasons} formatMessage={formatMessage} />);

        var boxes = container.querySelectorAll('input[type=checkbox]');

        expect(boxes[0].checked).toBe(false);
        expect(boxes[1].checked).toBe(true);

        click(boxes[0]);

        expect(rejection.toggleReason).toHaveBeenCalledWith('r1');
    });

    it('should pass the comment on and show the reason error', function() {
        rejection.errors = {
            rejectionReasonIds: {
                key: 'vaccineForecast.error.reasonRequired'
            }
        };
        render(<RejectForecastModal rejection={rejection} reasons={reasons} formatMessage={formatMessage} />);

        setValue(container.querySelector('#vaccineForecastRejectComments'), 'Wrong catchment');

        expect(rejection.setComments).toHaveBeenCalledWith('Wrong catchment');
        expect(errors()).toEqual(['vaccineForecast.error.reasonRequired']);
    });

    it('should show a refusal of the whole form above it', function() {
        rejection.formError = 'The forecast is APPROVED';

        render(<RejectForecastModal rejection={rejection} reasons={reasons} formatMessage={formatMessage} />);

        expect(container.querySelector('.page-content > .invalid-name').textContent)
            .toEqual('The forecast is APPROVED');
    });

    it('should reject and cancel', function() {
        render(<RejectForecastModal rejection={rejection} reasons={reasons} formatMessage={formatMessage} />);

        click(button('vaccineForecast.reject'));
        click(button('vaccineForecast.cancel'));

        expect(rejection.submit).toHaveBeenCalled();
        expect(rejection.close).toHaveBeenCalled();
    });
});
