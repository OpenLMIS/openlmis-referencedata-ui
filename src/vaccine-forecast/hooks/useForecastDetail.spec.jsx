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

import useForecastDetail from './useForecastDetail';

describe('useForecastDetail', function() {

    var $q, $rootScope, $state, container, forecastService, loadingModalService, referenceData, forecast,
        current, props;

    function Harness(harnessProps) {
        current = useForecastDetail(harnessProps.args);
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
        flush();
    }

    // The forecast arrives in one digest, and the orderables and reasons it needs in the next.
    function render() {
        act(function() {
            ReactDOM.render(<Harness args={angular.extend({
                id: 'forecast-id',
                productsWithoutSetting: null,
                from: null,
                filters: null,
                forecastService: forecastService,
                loadingModalService: loadingModalService,
                referenceData: referenceData,
                $state: $state,
                formatMessage: function(key) {
                    return key;
                }
            }, props)} />, container);
        });
        flush();
        flush();
    }

    function withStatus(status, extra) {
        return angular.extend({}, forecast, {
            status: status
        }, extra);
    }

    beforeEach(function() {
        var injector = angular.injector(['ng']);
        $q = injector.get('$q');
        $rootScope = injector.get('$rootScope');

        forecastService = jasmine.createSpyObj('vaccineForecastService', ['get', 'getOrderablesByIds',
            'getRejectionReasons', 'submit', 'authorize', 'approve', 'reject', 'remove']);
        loadingModalService = jasmine.createSpyObj('loadingModalService', ['open', 'close']);
        $state = jasmine.createSpyObj('$state', ['go']);
        $state.go.andReturn($q.resolve());
        spyOn(toast, 'success');
        props = {};

        referenceData = {
            loaded: true,
            permissions: [
                {
                    right: 'VACCINE_FORECAST_PREPARE',
                    facilityId: 'n007',
                    programId: 'epi'
                },
                {
                    right: 'VACCINE_FORECAST_SUBMIT',
                    facilityId: 'n007',
                    programId: 'epi'
                },
                {
                    right: 'VACCINE_FORECAST_APPROVE',
                    facilityId: 'n007',
                    programId: 'epi'
                }
            ],
            facilities: [{
                id: 'n007',
                name: 'Lurio'
            }],
            programs: [{
                id: 'epi',
                name: 'EPI'
            }]
        };

        forecast = {
            id: 'forecast-id',
            facilityId: 'n007',
            programId: 'epi',
            targetYear: 2027,
            catchmentPopulation: 10000,
            status: 'DRAFT',
            lineItems: [
                {
                    orderableId: 'syringe',
                    type: 'SUPPLY',
                    forecastedAmount: 500
                },
                {
                    orderableId: 'bcg',
                    type: 'VACCINE',
                    wastagePercentage: 50,
                    forecastedAmount: 900
                }
            ],
            statusChanges: [{
                status: 'DRAFT',
                occurredDate: '2027-01-01T10:00:00Z'
            }]
        };

        forecastService.get.andReturn($q.resolve(forecast));
        forecastService.getOrderablesByIds.andReturn($q.resolve([
            {
                id: 'bcg',
                productCode: 'V1',
                fullProductName: 'BCG'
            },
            {
                id: 'syringe',
                productCode: 'S1',
                fullProductName: 'Syringe'
            }
        ]));
        forecastService.getRejectionReasons.andReturn($q.resolve([{
            id: 'r1',
            name: 'incorrect form',
            active: true,
            rejectionReasonCategory: {
                code: 'BUQ'
            }
        }]));

        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(function() {
        act(function() {
            ReactDOM.unmountComponentAtNode(container);
        });
        document.body.removeChild(container);
    });

    it('should load the forecast with its products named, vaccines and supplies apart', function() {
        render();

        expect(forecastService.get).toHaveBeenCalledWith('forecast-id');
        expect(forecastService.getOrderablesByIds).toHaveBeenCalledWith(['syringe', 'bcg']);
        expect(current.vaccines[0].productName).toEqual('BCG');
        expect(current.supplies[0].productName).toEqual('Syringe');
        expect(current.facilityName).toEqual('Lurio');
        expect(current.programName).toEqual('EPI');
        expect(current.history.length).toBe(1);
    });

    it('should offer the actions of the status and the user\'s rights', function() {
        render();

        expect(current.actions).toEqual(['prepare', 'submit', 'delete']);
    });

    it('should not load the rejection reasons for a forecast never rejected and not rejectable', function() {
        render();

        expect(forecastService.getRejectionReasons).not.toHaveBeenCalled();
    });

    it('should name the reasons of a rejection in the history', function() {
        forecastService.get.andReturn($q.resolve(withStatus('REJECTED', {
            statusChanges: [{
                status: 'REJECTED',
                occurredDate: '2027-01-02T10:00:00Z',
                rejection: {
                    rejectionReasonIds: ['r1'],
                    generalComments: 'Wrong catchment'
                }
            }]
        })));

        render();

        expect(current.history[0].rejection.reasons).toEqual(['incorrect form']);
        expect(current.actions).toEqual(['prepare', 'submit']);
    });

    it('should expose the products without a setting passed in, and none when absent', function() {
        render();

        expect(current.productsWithoutSetting).toEqual([]);

        props.productsWithoutSetting = [{
            id: 'p',
            productCode: 'X',
            fullProductName: 'No setting'
        }];
        render();

        expect(current.productsWithoutSetting.length).toBe(1);
    });

    it('should show the returned status after submit, without an authorize step when it comes back authorized',
        function() {
            forecastService.submit.andReturn($q.resolve(withStatus('AUTHORIZED')));
            render();
            loadingModalService.close.reset();

            run(function() {
                current.run('submit');
            });

            expect(forecastService.submit).toHaveBeenCalledWith('forecast-id');
            expect(current.forecast.status).toEqual('AUTHORIZED');
            expect(current.actions).toEqual(['approve', 'reject']);
            expect(loadingModalService.close).toHaveBeenCalled();
        });

    it('should keep the forecast when a transition is refused', function() {
        forecastService.submit.andReturn($q.reject({
            status: 400
        }));
        render();
        loadingModalService.close.reset();

        run(function() {
            current.run('submit');
        });

        expect(current.forecast.status).toEqual('DRAFT');
        expect(loadingModalService.close).toHaveBeenCalled();
        expect(toast.success).not.toHaveBeenCalled();
    });

    it('should authorize a submitted forecast and say so', function() {
        forecastService.get.andReturn($q.resolve(withStatus('SUBMITTED')));
        forecastService.authorize.andReturn($q.resolve(withStatus('AUTHORIZED')));
        referenceData.permissions.push({
            right: 'VACCINE_FORECAST_AUTHORIZE',
            facilityId: 'n007',
            programId: 'epi'
        });
        render();

        expect(current.actions).toEqual(['authorize']);

        run(function() {
            current.run('authorize');
        });

        expect(forecastService.authorize).toHaveBeenCalledWith('forecast-id');
        expect(current.forecast.status).toEqual('AUTHORIZED');
        expect(toast.success).toHaveBeenCalledWith('vaccineForecast.authorize.done');
    });

    it('should go back to the approval list after an approval started there', function() {
        forecastService.get.andReturn($q.resolve(withStatus('AUTHORIZED')));
        forecastService.approve.andReturn($q.resolve(withStatus('APPROVED')));
        props.from = 'approval';
        render();

        run(function() {
            current.run('approve');
        });

        expect($state.go).toHaveBeenCalledWith('openlmis.vaccineForecasting.approval', {
            programId: 'epi'
        });
        expect(toast.success).toHaveBeenCalledWith('vaccineForecast.approve.done');
    });

    it('should say so only once the approval list is shown', function() {
        var navigation = $q.defer();
        $state.go.andReturn(navigation.promise);
        forecastService.get.andReturn($q.resolve(withStatus('AUTHORIZED')));
        forecastService.approve.andReturn($q.resolve(withStatus('APPROVED')));
        props.from = 'approval';
        render();

        run(function() {
            current.run('approve');
        });

        expect(toast.success).not.toHaveBeenCalled();

        navigation.resolve();
        flush();

        expect(toast.success).toHaveBeenCalledWith('vaccineForecast.approve.done');
    });

    it('should stay on the forecast after an approval started elsewhere', function() {
        forecastService.get.andReturn($q.resolve(withStatus('AUTHORIZED')));
        forecastService.approve.andReturn($q.resolve(withStatus('APPROVED')));
        render();

        run(function() {
            current.run('approve');
        });

        expect($state.go).not.toHaveBeenCalled();
        expect(current.actions).toEqual([]);
        expect(toast.success).toHaveBeenCalledWith('vaccineForecast.approve.done');
    });

    describe('back', function() {

        it('should go back to the forecast list on the filters it was opened with', function() {
            props.filters = {
                programId: 'epi',
                status: ['DRAFT']
            };
            render();

            run(function() {
                current.back();
            });

            expect($state.go).toHaveBeenCalledWith('openlmis.vaccineForecasting.forecasts', {
                filters: {
                    programId: 'epi',
                    status: ['DRAFT']
                }
            });
        });

        it('should go back to the approval list on the program of the forecast when opened from there', function() {
            props.from = 'approval';
            render();

            run(function() {
                current.back();
            });

            expect($state.go).toHaveBeenCalledWith('openlmis.vaccineForecasting.approval', {
                programId: 'epi'
            });
        });
    });

    describe('latest rejection', function() {

        var rejected = function(status) {
            return withStatus(status, {
                statusChanges: [
                    {
                        status: 'REJECTED',
                        occurredDate: '2027-01-05T10:00:00Z',
                        rejection: {
                            rejectionReasonIds: ['r1'],
                            generalComments: 'Wrong catchment'
                        }
                    },
                    {
                        status: 'REJECTED',
                        occurredDate: '2027-01-02T10:00:00Z',
                        rejection: {
                            rejectionReasonIds: ['r1'],
                            generalComments: 'Older'
                        }
                    },
                    {
                        status: 'DRAFT',
                        occurredDate: '2027-01-03T10:00:00Z'
                    }
                ]
            });
        };

        it('should give the newest rejection, named, while the forecast is rejected', function() {
            forecastService.get.andReturn($q.resolve(rejected('REJECTED')));

            render();

            expect(current.latestRejection).toEqual({
                occurredDate: '2027-01-05T10:00:00Z',
                reasons: ['incorrect form'],
                generalComments: 'Wrong catchment'
            });
        });

        it('should wait for the reason names before giving the rejection', function() {
            var reasons = $q.defer();
            forecastService.getRejectionReasons.andReturn(reasons.promise);
            forecastService.get.andReturn($q.resolve(rejected('REJECTED')));

            render();

            expect(current.latestRejection).toBeNull();

            reasons.resolve([{
                id: 'r1',
                name: 'incorrect form',
                active: true,
                rejectionReasonCategory: {
                    code: 'BUQ'
                }
            }]);
            flush();

            expect(current.latestRejection.reasons).toEqual(['incorrect form']);
        });

        it('should give the rejection with the reason ids when the names cannot be loaded', function() {
            forecastService.getRejectionReasons.andReturn($q.reject({
                status: 404
            }));
            forecastService.get.andReturn($q.resolve(rejected('REJECTED')));

            render();

            expect(current.latestRejection.reasons).toEqual(['r1']);
        });

        it('should give none once the forecast has moved on', function() {
            forecastService.get.andReturn($q.resolve(rejected('DRAFT')));

            render();

            expect(current.latestRejection).toBeNull();
        });
    });

    describe('rejection', function() {

        beforeEach(function() {
            forecastService.get.andReturn($q.resolve(withStatus('AUTHORIZED')));
            forecastService.reject.andReturn($q.resolve(withStatus('REJECTED')));
        });

        it('should load the reasons of the BUQ category for a forecast that can be rejected', function() {
            render();

            expect(current.reasons.map(function(reason) {
                return reason.id;
            })).toEqual(['r1']);
        });

        it('should send nothing without a reason', function() {
            render();
            run(function() {
                current.rejection.open();
            });

            run(function() {
                current.rejection.submit();
            });

            expect(forecastService.reject).not.toHaveBeenCalled();
            expect(current.rejection.errors.rejectionReasonIds.key).toEqual('vaccineForecast.error.reasonRequired');
        });

        it('should reject with the chosen reasons and comment, and close', function() {
            render();
            run(function() {
                current.rejection.open();
            });
            run(function() {
                current.rejection.toggleReason('r1');
            });
            run(function() {
                current.rejection.setComments('Wrong catchment');
            });

            run(function() {
                current.rejection.submit();
            });

            expect(forecastService.reject).toHaveBeenCalledWith('forecast-id', {
                rejectionReasonIds: ['r1'],
                generalComments: 'Wrong catchment'
            });

            expect(current.rejection.isOpen).toBe(false);
            expect(current.forecast.status).toEqual('REJECTED');
        });

        it('should unselect a reason chosen twice', function() {
            render();
            run(function() {
                current.rejection.open();
            });
            run(function() {
                current.rejection.toggleReason('r1');
            });
            run(function() {
                current.rejection.toggleReason('r1');
            });

            expect(current.rejection.values.rejectionReasonIds).toEqual([]);
        });

        it('should keep the modal open with the API\'s message when the rejection is refused', function() {
            forecastService.reject.andReturn($q.reject({
                data: {
                    messageKey: 'buq.error.forecast.rejection.reasonRequired',
                    message: 'A reason is required'
                }
            }));
            render();
            run(function() {
                current.rejection.open();
            });
            run(function() {
                current.rejection.toggleReason('r1');
            });

            run(function() {
                current.rejection.submit();
            });

            expect(current.rejection.isOpen).toBe(true);
            expect(current.rejection.errors.rejectionReasonIds.message).toEqual('A reason is required');
            expect(current.rejection.formError).toBeNull();
        });

        it('should show any other refusal above the form, not under the reasons', function() {
            forecastService.reject.andReturn($q.reject({
                data: {
                    messageKey: 'buq.error.forecast.status.invalid',
                    message: 'The forecast is APPROVED'
                }
            }));
            render();
            run(function() {
                current.rejection.open();
            });
            run(function() {
                current.rejection.toggleReason('r1');
            });

            run(function() {
                current.rejection.submit();
            });

            expect(current.rejection.isOpen).toBe(true);
            expect(current.rejection.errors).toEqual({});
            expect(current.rejection.formError).toEqual('The forecast is APPROVED');

            run(function() {
                current.rejection.close();
            });
            run(function() {
                current.rejection.open();
            });

            expect(current.rejection.formError).toBeNull();
        });
    });

    describe('deletion', function() {

        it('should delete after confirmation and go back to the list', function() {
            forecastService.remove.andReturn($q.resolve());
            render();

            run(function() {
                current.deletion.open();
            });

            expect(current.deletion.isOpen).toBe(true);

            run(function() {
                current.deletion.confirm();
            });

            expect(forecastService.remove).toHaveBeenCalledWith('forecast-id');
            expect($state.go).toHaveBeenCalledWith('openlmis.vaccineForecasting.forecasts', {
                filters: null
            });
            expect(toast.success).toHaveBeenCalledWith('vaccineForecast.delete.done');
        });

        it('should close the confirmation when the delete is refused', function() {
            forecastService.remove.andReturn($q.reject({
                status: 400
            }));
            render();
            run(function() {
                current.deletion.open();
            });

            run(function() {
                current.deletion.confirm();
            });

            expect(current.deletion.isOpen).toBe(false);
            expect($state.go).not.toHaveBeenCalled();
        });
    });
});
