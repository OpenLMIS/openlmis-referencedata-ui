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

import ConfigurationTableHeader from './ConfigurationTableHeader';

describe('ConfigurationTableHeader', function() {

    var container, onAdd;

    function render(addHint) {
        act(function() {
            ReactDOM.render(
                <ConfigurationTableHeader
                    addLabel='Add supply ratio'
                    onAdd={onAdd}
                    addHint={addHint}
                />,
                container
            );
        });
    }

    function children() {
        return Array.prototype.slice.call(container.querySelector('.admin-buq-table-header').children);
    }

    beforeEach(function() {
        onAdd = jasmine.createSpy('onAdd');
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should show the hint before a disabled add button', function() {
        render('Select a program to choose its products.');

        expect(children().map(function(child) {
            return child.tagName;
        })).toEqual(['SPAN', 'BUTTON']);
        expect(children()[0].className).toEqual('admin-vaccine-forecasting-add-hint');
        expect(children()[0].textContent).toEqual('Select a program to choose its products.');
        expect(children()[1].disabled).toBe(true);
    });

    it('should show only an enabled add button without a hint', function() {
        render(undefined);

        expect(children().length).toBe(1);
        expect(children()[0].disabled).toBe(false);

        act(function() {
            children()[0].click();
        });

        expect(onAdd).toHaveBeenCalled();
    });
});
