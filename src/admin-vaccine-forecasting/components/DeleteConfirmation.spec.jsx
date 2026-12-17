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

import DeleteConfirmation from './DeleteConfirmation';

describe('DeleteConfirmation', function() {

    var container, onConfirm, onCancel;

    function render(error) {
        act(function() {
            ReactDOM.render(
                <DeleteConfirmation
                    message='Delete "CHB1"?'
                    error={error}
                    onConfirm={onConfirm}
                    onCancel={onCancel}
                    formatMessage={function(key) {
                        return key;
                    }}
                />,
                container
            );
        });
    }

    function button(text) {
        return Array.prototype.slice.call(container.querySelectorAll('button'))
            .filter(function(candidate) {
                return candidate.textContent.trim() === text;
            })[0];
    }

    beforeEach(function() {
        onConfirm = jasmine.createSpy('onConfirm');
        onCancel = jasmine.createSpy('onCancel');
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should ask the question without an error', function() {
        render(null);

        expect(container.querySelector('.section').textContent).toEqual('Delete "CHB1"?');
        expect(container.querySelector('.invalid-name')).toBe(null);
    });

    it('should show why a delete was refused', function() {
        render('Population segment is in use.');

        expect(container.querySelector('.invalid-name').textContent).toEqual('Population segment is in use.');
    });

    it('should confirm and cancel through its buttons', function() {
        render(null);

        act(function() {
            button('adminVaccineForecasting.delete').click();
        });
        act(function() {
            button('adminVaccineForecasting.cancel').click();
        });

        expect(onConfirm).toHaveBeenCalled();
        expect(onCancel).toHaveBeenCalled();
    });
});
