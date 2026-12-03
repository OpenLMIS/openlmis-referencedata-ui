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

import { forecastListColumns, supplyColumns, vaccineColumns } from './forecastColumns';

describe('forecastColumns', function() {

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

    function headers(columns) {
        return columns.map(function(column) {
            return column.Header;
        });
    }

    describe('forecastListColumns', function() {

        it('should show the program column unless it is left out', function() {
            expect(headers(forecastListColumns({
                formatMessage: formatMessage,
                onView: angular.noop
            }))).toEqual(['vaccineForecast.facility', 'vaccineForecast.program', 'vaccineForecast.targetYear',
                'vaccineForecast.status', 'vaccineForecast.modified', 'vaccineForecast.actions']);

            expect(headers(forecastListColumns({
                formatMessage: formatMessage,
                onView: angular.noop,
                showProgram: false
            }))).not.toContain('vaccineForecast.program');
        });

        it('should translate the status, format the modified date and open the forecast from its View button',
            function() {
                var onView = jasmine.createSpy('onView'),
                    columns = forecastListColumns({
                        formatMessage: formatMessage,
                        onView: onView,
                        formatDate: function(date) {
                            return 'on ' + date;
                        }
                    });

                expect(columns[3].Cell({
                    value: 'IN_APPROVAL'
                })).toEqual('vaccineForecast.status.IN_APPROVAL');

                expect(columns[4].accessor).toEqual('modifiedDate');
                expect(columns[4].Cell({
                    value: '2027-01-01T10:00:00Z'
                })).toEqual('on 2027-01-01T10:00:00Z');

                render(columns[5].Cell({
                    value: 'forecast-id'
                }));
                click(button('vaccineForecast.view'));

                expect(onView).toHaveBeenCalledWith('forecast-id');
            });
    });

    describe('vaccineColumns', function() {

        it('should name the product by code and name, or by name alone', function() {
            var product = vaccineColumns(formatMessage)[0];

            expect(product.Cell({
                row: {
                    original: {
                        productCode: 'bcg20',
                        productName: 'BCG'
                    }
                }
            })).toEqual('bcg20 - BCG');

            expect(product.Cell({
                row: {
                    original: {
                        productCode: '',
                        productName: 'unknown-id'
                    }
                }
            })).toEqual('unknown-id');
        });

        it('should derive the wastage factor from the wastage percentage', function() {
            var factor = vaccineColumns(formatMessage).filter(function(column) {
                return column.id === 'wastageFactor';
            })[0];

            expect(factor.accessor).toEqual('wastagePercentage');
            expect(factor.Cell({
                value: 15
            })).toEqual('1.18');
        });

        it('should show the inputs and results of a vaccine line item', function() {
            expect(vaccineColumns(formatMessage).map(function(column) {
                return column.id || column.accessor;
            })).toEqual(['productName', 'dosesPerTarget', 'coveragePercentage', 'wastagePercentage', 'wastageFactor',
                'bufferMonths', 'targetPopulation', 'annualDemand', 'bufferStock', 'forecastedAmount']);
        });
    });

    it('should show a supply with its forecasted amount', function() {
        expect(supplyColumns(formatMessage).map(function(column) {
            return column.accessor;
        })).toEqual(['productName', 'forecastedAmount']);
    });
});
