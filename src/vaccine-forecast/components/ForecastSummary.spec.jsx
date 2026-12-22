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

import ForecastSummary from './ForecastSummary';

describe('ForecastSummary', function() {

    var container;

    function formatMessage(key, params) {
        return params ? key + JSON.stringify(params) : key;
    }

    function render(element) {
        act(function() {
            ReactDOM.render(element, container);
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

    var forecast = {
        targetYear: 2027,
        status: 'DRAFT',
        catchmentPopulation: 12000
    };

    it('should show the forecast, its status and catchment population', function() {
        render(<ForecastSummary forecast={forecast} facilityName='Lurio' programName='EPI'
            productsWithoutSetting={[]} formatMessage={formatMessage} />);

        expect(container.querySelector('h2').textContent)
            .toEqual('vaccineForecast.detail.title{"facility":"Lurio","program":"EPI","year":"2027"}');

        expect(Array.prototype.slice.call(container.querySelectorAll('dd')).map(function(element) {
            return element.textContent;
        })).toEqual(['vaccineForecast.status.DRAFT', '12000']);

        expect(container.querySelector('.vaccine-forecast-notice')).toBeNull();
        expect(container.querySelector('.vaccine-forecast-rejected')).toBeNull();
    });

    it('should show the latest rejection, with its reasons and comment', function() {
        render(<ForecastSummary forecast={forecast} facilityName='Lurio' programName='EPI'
            productsWithoutSetting={[]} rejection={{
                occurredDate: 'd1',
                reasons: ['incorrect form', 'wrong year'],
                generalComments: 'Wrong catchment'
            }} formatDate={function(date) {
                return 'on ' + date;
            }} formatMessage={formatMessage} />);

        expect(container.querySelector('.vaccine-forecast-rejected').textContent)
            .toEqual('vaccineForecast.rejected{"date":"on d1"}' +
                'vaccineForecast.reject.reasons: incorrect form, wrong year' +
                'vaccineForecast.reject.comments: Wrong catchment');
    });

    it('should show the latest rejection without a comment line when there is none', function() {
        render(<ForecastSummary forecast={forecast} facilityName='Lurio' programName='EPI'
            productsWithoutSetting={[]} rejection={{
                occurredDate: 'd1',
                reasons: ['incorrect form'],
                generalComments: ''
            }} formatDate={function(date) {
                return 'on ' + date;
            }} formatMessage={formatMessage} />);

        expect(container.querySelector('.vaccine-forecast-rejected').textContent)
            .toEqual('vaccineForecast.rejected{"date":"on d1"}vaccineForecast.reject.reasons: incorrect form');
    });

    it('should list the products left out for lack of a setting', function() {
        render(<ForecastSummary forecast={forecast} facilityName='Lurio' programName='EPI'
            productsWithoutSetting={[{
                id: 'p',
                productCode: 'polio20',
                fullProductName: 'Polio (20 dose)'
            }]} formatMessage={formatMessage} />);

        expect(container.querySelector('.vaccine-forecast-notice li').textContent)
            .toEqual('polio20 - Polio (20 dose)');
    });
});
