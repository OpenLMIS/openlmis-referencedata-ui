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

import ForecastStatusHistory from './ForecastStatusHistory';

describe('ForecastStatusHistory', function() {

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


    it('should list the changes in order with the rejection under its own change', function() {
        render(<ForecastStatusHistory
            history={[
                {
                    status: 'SUBMITTED',
                    occurredDate: 'd1',
                    rejection: null
                },
                {
                    status: 'REJECTED',
                    occurredDate: 'd2',
                    rejection: {
                        reasons: ['incorrect form', 'wrong year'],
                        generalComments: 'Wrong catchment'
                    }
                },
                {
                    status: 'DRAFT',
                    occurredDate: 'd3',
                    rejection: {
                        reasons: ['incorrect form'],
                        generalComments: null
                    }
                }
            ]}
            formatDate={function(date) {
                return 'on ' + date;
            }}
            formatMessage={formatMessage}
        />);

        var items = container.querySelectorAll('li');

        expect(items.length).toBe(3);
        expect(items[0].textContent).toEqual('vaccineForecast.status.SUBMITTED on d1');
        expect(items[1].querySelector('.vaccine-forecast-rejection').textContent)
            .toEqual('vaccineForecast.reject.reasons: incorrect form, wrong year' +
                'vaccineForecast.reject.comments: Wrong catchment');

        expect(items[2].querySelector('.vaccine-forecast-rejection').textContent)
            .toEqual('vaccineForecast.reject.reasons: incorrect form');
    });
});
