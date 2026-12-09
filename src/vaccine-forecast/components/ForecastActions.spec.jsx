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

import ForecastActions from './ForecastActions';

describe('ForecastActions', function() {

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

    var handlers;

    function renderActions(actions) {
        render(<ForecastActions actions={actions} onBack={handlers.onBack} onDelete={handlers.onDelete}
            onPrepare={handlers.onPrepare} onReject={handlers.onReject} onTransition={handlers.onTransition}
            formatMessage={formatMessage} />);
    }

    function labels() {
        return Array.prototype.slice.call(container.querySelectorAll('button')).map(function(element) {
            return element.textContent;
        });
    }

    beforeEach(function() {
        handlers = jasmine.createSpyObj('handlers', ['onBack', 'onDelete', 'onPrepare', 'onReject', 'onTransition']);
    });

    it('should show Back first, then a button for each action offered', function() {
        renderActions(['prepare', 'submit', 'delete']);

        expect(labels()).toEqual(['vaccineForecast.back', 'vaccineForecast.delete', 'vaccineForecast.prepareAgain',
            'vaccineForecast.submit']);

        renderActions([]);

        expect(labels()).toEqual(['vaccineForecast.back']);
    });

    it('should go back', function() {
        renderActions([]);

        click(button('vaccineForecast.back'));

        expect(handlers.onBack).toHaveBeenCalled();
    });

    it('should open the dialogs for delete, prepare again and reject', function() {
        renderActions(['prepare', 'delete', 'reject']);

        click(button('vaccineForecast.delete'));
        click(button('vaccineForecast.prepareAgain'));
        click(button('vaccineForecast.reject'));

        expect(handlers.onDelete).toHaveBeenCalled();
        expect(handlers.onPrepare).toHaveBeenCalled();
        expect(handlers.onReject).toHaveBeenCalled();
        expect(handlers.onTransition).not.toHaveBeenCalled();
    });

    it('should run submit, authorize and approve at once', function() {
        renderActions(['submit', 'authorize', 'approve']);

        click(button('vaccineForecast.authorize'));
        click(button('vaccineForecast.approve'));

        expect(handlers.onTransition).toHaveBeenCalledWith('authorize');
        expect(handlers.onTransition).toHaveBeenCalledWith('approve');
    });
});
