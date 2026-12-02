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
import { toast } from 'react-toastify';

import { useConfigurationDeletion, useConfigurationEditor } from './useConfigurationEditor';

describe('configuration editor hooks', function() {

    var $q, $rootScope, container, loadingModalService, current;

    function formatMessage(key) {
        return key;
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

    function rejected(response) {
        return function() {
            return $q.reject(response);
        };
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);
        spyOn(toast, 'success');

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    describe('useConfigurationEditor', function() {

        var options;

        function Harness(props) {
            current = useConfigurationEditor(props.options);
            return null;
        }

        function render() {
            act(function() {
                ReactDOM.render(<Harness options={options} />, container);
            });
        }

        beforeEach(function() {
            options = {
                validate: jasmine.createSpy('validate').andReturn({}),
                toPayload: jasmine.createSpy('toPayload').andCallFake(function(values) {
                    return {
                        id: values.id,
                        code: values.code
                    };
                }),
                create: jasmine.createSpy('create').andCallFake(function() {
                    return $q.resolve({});
                }),
                update: jasmine.createSpy('update').andCallFake(function() {
                    return $q.resolve({});
                }),
                fieldNames: ['code', 'name'],
                onSaved: jasmine.createSpy('onSaved'),
                loadingModalService: loadingModalService,
                formatMessage: formatMessage,
                savedMessageKey: 'saved.key'
            };
            render();
        });

        it('should start closed', function() {
            expect(current.values).toBe(null);
        });

        it('should open with the given values and no errors', function() {
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });

            expect(current.values).toEqual({
                code: 'CHB1'
            });
            expect(current.errors).toEqual({});
            expect(current.formError).toBe(null);
        });

        it('should change one value and clear the errors it had', function() {
            options.validate.andReturn({
                code: {
                    key: 'required'
                },
                name: {
                    key: 'required'
                }
            });
            run(function() {
                current.open({});
            });
            run(function() {
                current.submit();
            });

            run(function() {
                current.change('code', 'CHB1');
            });

            expect(current.values).toEqual({
                code: 'CHB1'
            });
            expect(current.errors.code).toBeUndefined();
            expect(current.errors.name).toEqual({
                key: 'required'
            });
        });

        it('should show the errors of the checks and send nothing', function() {
            options.validate.andReturn({
                code: {
                    key: 'required'
                }
            });
            run(function() {
                current.open({});
            });

            run(function() {
                current.submit();
            });

            expect(current.errors).toEqual({
                code: {
                    key: 'required'
                }
            });
            expect(options.create).not.toHaveBeenCalled();
            expect(loadingModalService.open).not.toHaveBeenCalled();
        });

        it('should create new values, then close, confirm and report the save', function() {
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(options.create).toHaveBeenCalledWith({
                id: undefined,
                code: 'CHB1'
            });
            expect(options.update).not.toHaveBeenCalled();
            expect(loadingModalService.open).toHaveBeenCalled();
            expect(loadingModalService.close).toHaveBeenCalled();
            expect(current.values).toBe(null);
            expect(toast.success).toHaveBeenCalledWith('saved.key');
            expect(options.onSaved).toHaveBeenCalled();
        });

        it('should update values that have an id', function() {
            run(function() {
                current.open({
                    id: 'segment-id',
                    code: 'CHB1'
                });
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(options.update).toHaveBeenCalledWith({
                id: 'segment-id',
                code: 'CHB1'
            });
            expect(options.create).not.toHaveBeenCalled();
        });

        it('should put an API error under the field it concerns and keep the values', function() {
            options.create.andCallFake(rejected({
                data: {
                    messageKey: 'buq.error.populationSegment.code.duplicated',
                    message: 'Duplicated.'
                }
            }));
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(current.errors).toEqual({
                code: {
                    message: 'Duplicated.'
                }
            });
            expect(current.formError).toBe(null);
            expect(current.values).toEqual({
                code: 'CHB1'
            });
            expect(loadingModalService.close).toHaveBeenCalled();
            expect(options.onSaved).not.toHaveBeenCalled();
            expect(toast.success).not.toHaveBeenCalled();
        });

        it('should put an API error that concerns no field on the form', function() {
            options.create.andCallFake(rejected({
                data: {
                    messageKey: 'buq.error.populationSegment.id.mismatch',
                    message: 'Mismatch.'
                }
            }));
            run(function() {
                current.open({});
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(current.errors).toEqual({});
            expect(current.formError).toEqual('Mismatch.');
        });

        it('should give a failure without a message the generic text', function() {
            options.create.andCallFake(rejected({
                status: 502
            }));
            run(function() {
                current.open({});
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(current.formError).toEqual('adminVaccineForecasting.error.unknown');
        });

        it('should clear the form error on the next change', function() {
            options.create.andCallFake(rejected({
                status: 502
            }));
            run(function() {
                current.open({});
            });
            run(function() {
                current.submit();
            });
            flush();

            run(function() {
                current.change('code', 'X');
            });

            expect(current.formError).toBe(null);
        });

        it('should keep the loading modal open until the list has reloaded', function() {
            var reload = $q.defer();
            options.onSaved.andReturn(reload.promise);
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });

            run(function() {
                current.submit();
            });
            flush();

            expect(options.onSaved).toHaveBeenCalled();
            expect(loadingModalService.close).not.toHaveBeenCalled();

            reload.resolve();
            flush();

            expect(loadingModalService.close).toHaveBeenCalled();
        });

        it('should drop the errors of an earlier attempt when sending again', function() {
            var responses = [{
                data: {
                    messageKey: 'buq.error.populationSegment.code.duplicated',
                    message: 'Duplicated.'
                }
            }, {
                status: 502
            }];
            options.create.andCallFake(function() {
                return $q.reject(responses.shift());
            });
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });
            run(function() {
                current.submit();
            });
            flush();

            run(function() {
                current.submit();
            });
            flush();

            expect(current.errors).toEqual({});
            expect(current.formError).toEqual('adminVaccineForecasting.error.unknown');
        });

        it('should close without saving', function() {
            run(function() {
                current.open({
                    code: 'CHB1'
                });
            });

            run(function() {
                current.close();
            });

            expect(current.values).toBe(null);
            expect(options.create).not.toHaveBeenCalled();
        });
    });

    describe('useConfigurationDeletion', function() {

        var options, item;

        function Harness(props) {
            current = useConfigurationDeletion(props.options);
            return null;
        }

        beforeEach(function() {
            item = {
                id: 'segment-id'
            };
            options = {
                remove: jasmine.createSpy('remove').andCallFake(function() {
                    return $q.resolve();
                }),
                onDeleted: jasmine.createSpy('onDeleted'),
                loadingModalService: loadingModalService,
                formatMessage: formatMessage,
                deletedMessageKey: 'deleted.key'
            };
            act(function() {
                ReactDOM.render(<Harness options={options} />, container);
            });
        });

        it('should hold the item to delete until closed', function() {
            run(function() {
                current.open(item);
            });

            expect(current.item).toBe(item);
            expect(current.error).toBe(null);

            run(function() {
                current.close();
            });

            expect(current.item).toBe(null);
        });

        it('should remove the item, then close, confirm and report the delete', function() {
            run(function() {
                current.open(item);
            });

            run(function() {
                current.confirm();
            });
            flush();

            expect(options.remove).toHaveBeenCalledWith(item);
            expect(loadingModalService.open).toHaveBeenCalled();
            expect(loadingModalService.close).toHaveBeenCalled();
            expect(current.item).toBe(null);
            expect(toast.success).toHaveBeenCalledWith('deleted.key');
            expect(options.onDeleted).toHaveBeenCalled();
        });

        it('should keep the loading modal open until the list has reloaded', function() {
            var reload = $q.defer();
            options.onDeleted.andReturn(reload.promise);
            run(function() {
                current.open(item);
            });

            run(function() {
                current.confirm();
            });
            flush();

            expect(options.onDeleted).toHaveBeenCalled();
            expect(loadingModalService.close).not.toHaveBeenCalled();

            reload.resolve();
            flush();

            expect(loadingModalService.close).toHaveBeenCalled();
        });

        it('should keep the item and show the message of a refused delete', function() {
            options.remove.andCallFake(rejected({
                data: {
                    messageKey: 'buq.error.populationSegment.inUse',
                    message: 'In use.'
                }
            }));
            run(function() {
                current.open(item);
            });

            run(function() {
                current.confirm();
            });
            flush();

            expect(current.item).toBe(item);
            expect(current.error).toEqual('In use.');
            expect(options.onDeleted).not.toHaveBeenCalled();
            expect(loadingModalService.close).toHaveBeenCalled();
        });

        it('should give a refused delete without a message the generic text', function() {
            options.remove.andCallFake(rejected({
                status: 502
            }));
            run(function() {
                current.open(item);
            });

            run(function() {
                current.confirm();
            });
            flush();

            expect(current.error).toEqual('adminVaccineForecasting.error.unknown');
        });

        it('should forget the error of an earlier attempt when opened again', function() {
            options.remove.andCallFake(rejected({
                status: 502
            }));
            run(function() {
                current.open(item);
            });
            run(function() {
                current.confirm();
            });
            flush();

            run(function() {
                current.open(item);
            });

            expect(current.error).toBe(null);
        });
    });
});
