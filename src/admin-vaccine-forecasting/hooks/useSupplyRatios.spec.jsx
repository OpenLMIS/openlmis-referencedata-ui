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

import useSupplyRatios from './useSupplyRatios';

describe('useSupplyRatios', function() {

    var $q, $rootScope, container, service, loadingModalService, current, program, supplyRatios;

    function Harness(props) {
        current = useSupplyRatios(props.args);
        return null;
    }

    function flush() {
        act(function() {
            $rootScope.$apply();
        });
    }

    function run(action) {
        act(function() {
            action();
        });
    }

    function render(selectedProgram) {
        act(function() {
            ReactDOM.render(<Harness args={{
                service: service,
                loadingModalService: loadingModalService,
                formatMessage: function(key) {
                    return key;
                },
                program: selectedProgram
            }} />, container);
        });
        flush();
    }

    function productOptions() {
        return current.fields[0].options.map(function(option) {
            return option.label;
        });
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        service = jasmine.createSpyObj('adminVaccineForecastingService', [
            'getSupplyRatios', 'getOrderablesByIds', 'getProgramOrderables',
            'createSupplyRatio', 'updateSupplyRatio', 'removeSupplyRatio'
        ]);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);

        program = {
            id: 'program-id',
            code: 'PRG004'
        };
        supplyRatios = [{
            id: 'ratio-id',
            vaccineOrderableId: 'bcg-id',
            supplyOrderableId: 'syringe-id',
            type: 'DOSE',
            ratio: 1.11
        }, {
            id: 'other-ratio-id',
            vaccineOrderableId: 'bcg-id',
            supplyOrderableId: 'unknown-id',
            type: 'BOX',
            ratio: 0.01
        }];

        service.getSupplyRatios.andReturn($q.resolve(supplyRatios));
        service.getOrderablesByIds.andReturn($q.resolve([{
            id: 'bcg-id',
            productCode: 'bcg20',
            fullProductName: 'BCG'
        }, {
            id: 'syringe-id',
            productCode: 'syringe05ml',
            fullProductName: 'Syringe 0.5ml'
        }]));
        service.getProgramOrderables.andReturn($q.resolve([{
            id: 'gas-id',
            productCode: 'gas',
            fullProductName: 'Gas'
        }]));
        service.createSupplyRatio.andReturn($q.resolve({}));
        service.updateSupplyRatio.andReturn($q.resolve({}));
        service.removeSupplyRatio.andReturn($q.resolve());

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should load every ratio and the products they use', function() {
        render(undefined);

        expect(current.supplyRatios).toEqual(supplyRatios);
        expect(service.getOrderablesByIds).toHaveBeenCalledWith(['bcg-id', 'syringe-id', 'unknown-id']);
        expect(current.productLabel('syringe-id')).toEqual('syringe05ml - Syringe 0.5ml');
        expect(current.productLabel('unknown-id')).toEqual('unknown-id');
        expect(current.typeLabel('DOSE')).toEqual('adminVaccineForecasting.supplyRatio.type.DOSE');
    });

    it('should not offer to add a ratio without a program', function() {
        render(undefined);

        expect(current.canAdd).toBe(false);
        expect(service.getProgramOrderables).not.toHaveBeenCalled();
    });

    it('should offer the products of the program and those the ratios use', function() {
        render(program);

        expect(current.canAdd).toBe(true);
        expect(service.getProgramOrderables).toHaveBeenCalledWith('PRG004');
        expect(productOptions()).toEqual(['bcg20 - BCG', 'gas - Gas', 'syringe05ml - Syringe 0.5ml']);
        expect(current.fields[1].options).toEqual(current.fields[0].options);
        expect(current.fields[2].options).toEqual([{
            value: 'DOSE',
            label: 'adminVaccineForecasting.supplyRatio.type.DOSE'
        }, {
            value: 'VIAL',
            label: 'adminVaccineForecasting.supplyRatio.type.VIAL'
        }, {
            value: 'BOX',
            label: 'adminVaccineForecasting.supplyRatio.type.BOX'
        }]);
    });

    it('should drop the products of a program that is cleared', function() {
        render(program);

        render(undefined);

        expect(current.canAdd).toBe(false);
        expect(productOptions()).toEqual(['bcg20 - BCG', 'syringe05ml - Syringe 0.5ml']);
    });

    it('should ignore the products of a program that is no longer selected', function() {
        var first = $q.defer(),
            second = $q.defer();
        service.getProgramOrderables.andCallFake(function(code) {
            return code === 'PRG004' ? first.promise : second.promise;
        });
        render(program);
        render({
            id: 'other-program-id',
            code: 'PRG001'
        });

        second.resolve([{
            id: 'needle-id',
            productCode: 'needle',
            fullProductName: 'Needle'
        }]);
        flush();
        first.resolve([{
            id: 'gas-id',
            productCode: 'gas',
            fullProductName: 'Gas'
        }]);
        flush();

        expect(productOptions()).toEqual(['bcg20 - BCG', 'needle - Needle', 'syringe05ml - Syringe 0.5ml']);
    });

    it('should keep the loading modal open until the ratios and the program products are both back', function() {
        var ratios = $q.defer(),
            products = $q.defer();
        service.getSupplyRatios.andReturn(ratios.promise);
        service.getProgramOrderables.andReturn(products.promise);
        render(program);

        products.resolve([]);
        flush();

        expect(loadingModalService.close).not.toHaveBeenCalled();

        ratios.resolve(supplyRatios);
        flush();

        expect(loadingModalService.close.callCount).toBe(1);
    });

    it('should keep the loading modal open when the products of a program no longer selected come back', function() {
        var first = $q.defer(),
            second = $q.defer();
        service.getProgramOrderables.andCallFake(function(code) {
            return code === 'PRG004' ? first.promise : second.promise;
        });
        render(program);
        render({
            id: 'other-program-id',
            code: 'PRG001'
        });
        loadingModalService.close.reset();

        first.resolve([]);
        flush();

        expect(loadingModalService.close).not.toHaveBeenCalled();

        second.resolve([]);
        flush();

        expect(loadingModalService.close.callCount).toBe(1);
    });

    it('should create a ratio and reload the list', function() {
        render(program);
        run(function() {
            current.editor.open({});
        });
        [['vaccineOrderableId', 'bcg-id'], ['supplyOrderableId', 'gas-id'], ['type', 'VIAL'], ['ratio', '2']]
            .forEach(function(change) {
                run(function() {
                    current.editor.change(change[0], change[1]);
                });
            });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(service.createSupplyRatio).toHaveBeenCalledWith({
            vaccineOrderableId: 'bcg-id',
            supplyOrderableId: 'gas-id',
            type: 'VIAL',
            ratio: 2
        });
        expect(service.getSupplyRatios.callCount).toBe(2);
    });

    it('should put a duplicated ratio under the supply', function() {
        service.updateSupplyRatio.andCallFake(function() {
            return $q.reject({
                data: {
                    messageKey: 'buq.error.supplyRatio.duplicated',
                    message: 'Duplicated.'
                }
            });
        });
        render(program);
        run(function() {
            current.editor.open(supplyRatios[0]);
        });

        run(function() {
            current.editor.submit();
        });
        flush();

        expect(current.editor.errors.supplyOrderableId).toEqual({
            message: 'Duplicated.'
        });
    });

    it('should delete a ratio and reload the list', function() {
        render(undefined);
        run(function() {
            current.deletion.open(supplyRatios[0]);
        });

        run(function() {
            current.deletion.confirm();
        });
        flush();

        expect(service.removeSupplyRatio).toHaveBeenCalledWith(supplyRatios[0]);
        expect(service.getSupplyRatios.callCount).toBe(2);
    });
});
