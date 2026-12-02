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

import ConfigurationModalForm from './ConfigurationModalForm';

describe('ConfigurationModalForm', function() {

    var container, onChange, onSubmit, onCancel, fields;

    function formatMessage(key, params) {
        return params ? key + JSON.stringify(params) : key;
    }

    function render(props) {
        act(function() {
            ReactDOM.render(
                <ConfigurationModalForm
                    title='Title'
                    submitText='Save'
                    fields={fields}
                    values={{}}
                    errors={{}}
                    formError={null}
                    onChange={onChange}
                    onSubmit={onSubmit}
                    onCancel={onCancel}
                    formatMessage={formatMessage}
                    {...props}
                />,
                container
            );
        });
    }

    function inputs() {
        return container.querySelectorAll('.field-full-width input, .field-full-width select, .field-full-width textarea');
    }

    function fieldError(index) {
        var next = container.querySelectorAll('.field-full-width')[index].nextElementSibling;
        return next && next.classList.contains('invalid-name') ? next.textContent : null;
    }

    function button(text) {
        return Array.prototype.slice.call(container.querySelectorAll('button'))
            .filter(function(candidate) {
                return candidate.textContent.trim() === text;
            })[0];
    }

    function setValue(element, value) {
        var prototype = element.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        act(function() {
            Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
            element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', {
                bubbles: true
            }));
        });
    }

    beforeEach(function() {
        onChange = jasmine.createSpy('onChange');
        onSubmit = jasmine.createSpy('onSubmit');
        onCancel = jasmine.createSpy('onCancel');

        fields = [
            {
                name: 'code',
                labelKey: 'label.code',
                type: 'text',
                required: true,
                maxLength: 50
            },
            {
                name: 'segment',
                labelKey: 'label.segment',
                type: 'select',
                required: true,
                options: [{
                    value: 's1',
                    label: 'Children'
                }]
            },
            {
                name: 'ratio',
                labelKey: 'label.ratio',
                type: 'number'
            },
            {
                name: 'description',
                labelKey: 'label.description',
                type: 'textarea'
            }
        ];

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should render a labelled input per field and mark the required ones', function() {
        render();

        var labels = container.querySelectorAll('strong');

        expect(container.querySelector('h2').textContent).toEqual('Title');
        expect(labels.length).toBe(4);
        expect(labels[0].textContent).toEqual('label.code');
        expect(labels[0].className).toEqual('is-required');
        expect(labels[2].className).toEqual('');
        expect(inputs()[0].tagName).toEqual('INPUT');
        expect(inputs()[0].getAttribute('maxlength')).toEqual('50');
        expect(inputs()[1].tagName).toEqual('SELECT');
        expect(inputs()[2].getAttribute('inputmode')).toEqual('decimal');
        expect(inputs()[3].tagName).toEqual('TEXTAREA');
    });

    it('should offer a placeholder before the options of a select', function() {
        render();

        var options = inputs()[1].querySelectorAll('option');

        expect(options.length).toBe(2);
        expect(options[0].value).toEqual('');
        expect(options[0].textContent).toEqual('adminVaccineForecasting.select');
        expect(options[1].value).toEqual('s1');
        expect(options[1].textContent).toEqual('Children');
    });

    it('should show values, and nothing for a missing or null value', function() {
        render({
            values: {
                code: 'CHB1',
                segment: 's1',
                ratio: 1.5,
                description: null
            }
        });

        expect(inputs()[0].value).toEqual('CHB1');
        expect(inputs()[1].value).toEqual('s1');
        expect(inputs()[2].value).toEqual('1.5');
        expect(inputs()[3].value).toEqual('');
    });

    it('should translate a client error with its parameters and mark the field', function() {
        render({
            errors: {
                code: {
                    key: 'error.maxLength',
                    params: {
                        max: '50'
                    }
                }
            }
        });

        expect(fieldError(0)).toEqual('error.maxLength{"max":"50"}');
        expect(inputs()[0].className).toContain('invalid-field');
        expect(fieldError(1)).toBe(null);
        expect(inputs()[1].className).not.toContain('invalid-field');
    });

    it('should show an API message under its field as it is', function() {
        render({
            errors: {
                segment: {
                    message: 'Population segment not found.'
                }
            }
        });

        expect(fieldError(1)).toEqual('Population segment not found.');
    });

    it('should show an error of the whole form above the fields', function() {
        render({
            formError: 'Something failed.'
        });

        expect(container.querySelector('.section > p.invalid-name').textContent).toEqual('Something failed.');
    });

    it('should pass each change on with the field name', function() {
        render();

        setValue(inputs()[0], 'CHB5');
        setValue(inputs()[1], 's1');

        expect(onChange).toHaveBeenCalledWith('code', 'CHB5');
        expect(onChange).toHaveBeenCalledWith('segment', 's1');
    });

    it('should submit and cancel through its buttons', function() {
        render();

        act(function() {
            button('Save').click();
        });
        act(function() {
            button('adminVaccineForecasting.cancel').click();
        });

        expect(onSubmit).toHaveBeenCalled();
        expect(onCancel).toHaveBeenCalled();
    });
});
