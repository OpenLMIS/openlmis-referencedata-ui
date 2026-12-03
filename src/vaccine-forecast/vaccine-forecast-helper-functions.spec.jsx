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

import {
    API_ERROR_FIELDS,
    FORECAST_STATUS,
    SEARCH_STATUSES,
    availableActions,
    fieldErrorFromResponse,
    indexById,
    permittedFacilities,
    permittedPrograms,
    rejectionReasonsFor,
    rightsFor,
    sortLineItems,
    statusHistory,
    toPrepareRequest,
    validatePrepare,
    validateReject,
    wastageFactor
} from './vaccine-forecast-helper-functions';

describe('vaccine-forecast-helper-functions', function() {

    var ERROR = 'vaccineForecast.error.';

    describe('statuses', function() {

        it('should search on every forecast status', function() {
            expect(SEARCH_STATUSES).toEqual(['DRAFT', 'REJECTED', 'SUBMITTED', 'AUTHORIZED', 'IN_APPROVAL',
                'APPROVED']);

            expect(FORECAST_STATUS.IN_APPROVAL).toEqual('IN_APPROVAL');
        });
    });

    describe('wastageFactor', function() {

        it('should round 100 / (100 - w) to two decimals', function() {
            expect(wastageFactor(25)).toEqual('1.33');
            expect(wastageFactor(50)).toEqual('2.00');
            expect(wastageFactor(0)).toEqual('1.00');
            expect(wastageFactor(99.99)).toEqual('10000.00');
        });

        it('should round up, not truncate', function() {
            expect(wastageFactor(40)).toEqual('1.67');
        });

        it('should give nothing without a wastage percentage', function() {
            expect(wastageFactor(null)).toBeNull();
            expect(wastageFactor(undefined)).toBeNull();
        });
    });

    describe('sortLineItems', function() {

        var orderablesById = {
            bcg: {
                id: 'bcg',
                productCode: 'V002',
                fullProductName: 'BCG'
            },
            penta: {
                id: 'penta',
                productCode: 'V001',
                fullProductName: 'Pentavalent'
            },
            syringe: {
                id: 'syringe',
                productCode: 'S001',
                fullProductName: 'Syringe'
            }
        };

        it('should split vaccines and supplies, each in product code order, with the product named', function() {
            var result = sortLineItems([
                {
                    orderableId: 'syringe',
                    type: 'SUPPLY'
                },
                {
                    orderableId: 'bcg',
                    type: 'VACCINE'
                },
                {
                    orderableId: 'penta',
                    type: 'VACCINE'
                }
            ], orderablesById);

            expect(result.vaccines.map(function(item) {
                return item.orderableId;
            })).toEqual(['penta', 'bcg']);

            expect(result.supplies.length).toBe(1);
            expect(result.supplies[0].productCode).toEqual('S001');
            expect(result.supplies[0].productName).toEqual('Syringe');
        });

        it('should name an unknown product by its id and put it last', function() {
            var result = sortLineItems([
                {
                    orderableId: 'unknown',
                    type: 'VACCINE'
                },
                {
                    orderableId: 'bcg',
                    type: 'VACCINE'
                }
            ], orderablesById);

            expect(result.vaccines[1].orderableId).toEqual('unknown');
            expect(result.vaccines[1].productName).toEqual('unknown');
            expect(result.vaccines[1].productCode).toEqual('');
        });

        it('should give empty lists for a forecast without line items', function() {
            expect(sortLineItems(undefined, {})).toEqual({
                vaccines: [],
                supplies: []
            });
        });
    });

    describe('availableActions', function() {

        var ALL = {
            prepare: true,
            submit: true,
            authorize: true,
            approve: true
        };

        it('should offer prepare, submit and delete on a DRAFT', function() {
            expect(availableActions('DRAFT', ALL)).toEqual(['prepare', 'submit', 'delete']);
        });

        it('should offer re-prepare and resubmit on a REJECTED forecast', function() {
            expect(availableActions('REJECTED', {
                prepare: true,
                submit: true
            })).toEqual(['prepare', 'submit']);
        });

        it('should offer authorize on a SUBMITTED forecast', function() {
            expect(availableActions('SUBMITTED', ALL)).toEqual(['authorize']);
        });

        it('should offer approve and reject to an approver only', function() {
            expect(availableActions('AUTHORIZED', {
                approve: true
            })).toEqual(['approve', 'reject']);

            expect(availableActions('IN_APPROVAL', {
                approve: true
            })).toEqual(['approve', 'reject']);

            expect(availableActions('AUTHORIZED', {
                submit: true,
                authorize: true
            })).toEqual([]);
        });

        it('should offer nothing on an APPROVED forecast', function() {
            expect(availableActions('APPROVED', ALL)).toEqual([]);
        });

        it('should offer each action only with its right', function() {
            expect(availableActions('DRAFT', {
                submit: true
            })).toEqual(['submit']);

            expect(availableActions('SUBMITTED', {
                submit: true
            })).toEqual([]);
        });
    });

    describe('permissions', function() {

        var permissions = [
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
                facilityId: 'd001',
                programId: 'epi'
            },
            {
                right: 'VACCINE_FORECAST_PREPARE',
                facilityId: 'n007',
                programId: 'fp'
            },
            {
                right: 'USERS_MANAGE'
            }
        ];

        it('should give the rights held for this facility and program', function() {
            expect(rightsFor(permissions, 'n007', 'epi')).toEqual({
                prepare: true,
                submit: true,
                authorize: false,
                approve: false
            });
        });

        it('should not count a right held at another facility', function() {
            expect(rightsFor(permissions, 'n007', 'epi').approve).toBe(false);
            expect(rightsFor(permissions, 'd001', 'epi').approve).toBe(true);
        });

        it('should list the facilities where one of the rights is held, in their given order', function() {
            var facilities = [{
                id: 'd001',
                name: 'Depot'
            }, {
                id: 'n007',
                name: 'Lurio'
            }, {
                id: 'other',
                name: 'Other'
            }];

            expect(permittedFacilities(permissions, ['VACCINE_FORECAST_PREPARE'], facilities))
                .toEqual([facilities[1]]);

            expect(permittedFacilities(permissions, ['VACCINE_FORECAST_PREPARE', 'VACCINE_FORECAST_APPROVE'],
                facilities)).toEqual([facilities[0], facilities[1]]);
        });

        it('should list the programs where one of the rights is held, at a facility when given', function() {
            var programs = [{
                id: 'epi',
                name: 'EPI'
            }, {
                id: 'fp',
                name: 'Family Planning'
            }];

            expect(permittedPrograms(permissions, ['VACCINE_FORECAST_PREPARE'], programs, 'n007'))
                .toEqual(programs);

            expect(permittedPrograms(permissions, ['VACCINE_FORECAST_APPROVE'], programs))
                .toEqual([programs[0]]);

            expect(permittedPrograms(permissions, ['VACCINE_FORECAST_PREPARE'], programs, 'd001'))
                .toEqual([]);
        });
    });

    describe('validatePrepare', function() {

        var valid = {
            facilityId: 'n007',
            programId: 'epi',
            targetYear: '2027',
            catchmentPopulation: '10000'
        };

        it('should accept a complete request', function() {
            expect(validatePrepare(valid)).toEqual({});
        });

        it('should accept an empty catchment population', function() {
            expect(validatePrepare(angular.extend({}, valid, {
                catchmentPopulation: ''
            }))).toEqual({});
        });

        it('should require the facility, the program and the year', function() {
            expect(validatePrepare({})).toEqual({
                facilityId: {
                    key: ERROR + 'required'
                },
                programId: {
                    key: ERROR + 'required'
                },
                targetYear: {
                    key: ERROR + 'required'
                }
            });
        });

        it('should refuse a year outside 1900 to 2999', function() {
            expect(validatePrepare(angular.extend({}, valid, {
                targetYear: '1899'
            }))).toEqual({
                targetYear: {
                    key: ERROR + 'range',
                    params: {
                        min: '1900',
                        max: '2999'
                    }
                }
            });
        });

        it('should refuse a negative, fractional or non-numeric catchment population', function() {
            expect(validatePrepare(angular.extend({}, valid, {
                catchmentPopulation: '-1'
            })).catchmentPopulation.key).toEqual(ERROR + 'range');

            expect(validatePrepare(angular.extend({}, valid, {
                catchmentPopulation: '1.5'
            })).catchmentPopulation.key).toEqual(ERROR + 'integer');

            expect(validatePrepare(angular.extend({}, valid, {
                catchmentPopulation: '1,5'
            })).catchmentPopulation.key).toEqual(ERROR + 'number');

            expect(validatePrepare(angular.extend({}, valid, {
                catchmentPopulation: '2147483648'
            })).catchmentPopulation.key).toEqual(ERROR + 'range');
        });
    });

    describe('toPrepareRequest', function() {

        it('should send numbers, and null for an empty catchment population', function() {
            expect(toPrepareRequest({
                facilityId: 'n007',
                programId: 'epi',
                targetYear: '2027',
                catchmentPopulation: ' '
            })).toEqual({
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2027,
                catchmentPopulation: null
            });
        });

        it('should send a given catchment population as a number', function() {
            expect(toPrepareRequest({
                facilityId: 'n007',
                programId: 'epi',
                targetYear: 2027,
                catchmentPopulation: '10000'
            }).catchmentPopulation).toBe(10000);
        });
    });

    describe('validateReject', function() {

        it('should require at least one reason', function() {
            expect(validateReject({
                rejectionReasonIds: []
            })).toEqual({
                rejectionReasonIds: {
                    key: ERROR + 'reasonRequired'
                }
            });

            expect(validateReject({})).toEqual({
                rejectionReasonIds: {
                    key: ERROR + 'reasonRequired'
                }
            });
        });

        it('should accept a reason without a comment', function() {
            expect(validateReject({
                rejectionReasonIds: ['reason-id']
            })).toEqual({});
        });
    });

    describe('fieldErrorFromResponse', function() {

        it('should map the catchment and reason errors to their fields', function() {
            expect(API_ERROR_FIELDS['buq.error.forecast.catchmentPopulation.invalid']).toEqual('catchmentPopulation');

            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.forecast.catchmentPopulation.required',
                    message: 'M'
                }
            })).toEqual({
                field: 'catchmentPopulation',
                message: 'M'
            });

            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.forecast.rejection.reasonRequired',
                    message: 'R'
                }
            }).field).toEqual('rejectionReasonIds');
        });

        it('should leave any other error to the form', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.forecast.notDraft',
                    message: 'N'
                }
            })).toEqual({
                field: null,
                message: 'N'
            });
        });

        it('should give no message for a response without a body', function() {
            expect(fieldErrorFromResponse({
                status: 500
            })).toEqual({
                field: null,
                message: null
            });

            expect(fieldErrorFromResponse(undefined)).toEqual({
                field: null,
                message: null
            });
        });
    });

    describe('statusHistory', function() {

        var reasonsById = {
            r1: {
                id: 'r1',
                name: 'incorrect form'
            }
        };

        it('should list the changes oldest first, with the rejection under its own change only', function() {
            var history = statusHistory([
                {
                    status: 'REJECTED',
                    occurredDate: '2027-01-03T10:00:00Z',
                    rejection: {
                        rejectionReasonIds: ['r1', 'gone'],
                        generalComments: 'Wrong catchment'
                    }
                },
                {
                    status: 'DRAFT',
                    occurredDate: '2027-01-01T10:00:00Z'
                },
                {
                    status: 'SUBMITTED',
                    occurredDate: '2027-01-02T10:00:00Z',
                    rejection: null
                }
            ], reasonsById);

            expect(history.map(function(change) {
                return change.status;
            })).toEqual(['DRAFT', 'SUBMITTED', 'REJECTED']);

            expect(history[0].rejection).toBeNull();
            expect(history[1].rejection).toBeNull();
            expect(history[2].rejection).toEqual({
                reasons: ['incorrect form', 'gone'],
                generalComments: 'Wrong catchment'
            });
        });

        it('should give an empty history without status changes', function() {
            expect(statusHistory(undefined, {})).toEqual([]);
        });
    });

    describe('rejectionReasonsFor', function() {

        it('should keep the active reasons of the BUQ category, by name', function() {
            var reasons = rejectionReasonsFor([
                {
                    id: 'b',
                    name: 'wrong year',
                    active: true,
                    rejectionReasonCategory: {
                        code: 'BUQ'
                    }
                },
                {
                    id: 'a',
                    name: 'incorrect form',
                    active: true,
                    rejectionReasonCategory: {
                        code: 'BUQ'
                    }
                },
                {
                    id: 'inactive',
                    name: 'old',
                    active: false,
                    rejectionReasonCategory: {
                        code: 'BUQ'
                    }
                },
                {
                    id: 'requisition',
                    name: 'missing data',
                    active: true,
                    rejectionReasonCategory: {
                        code: 'RQ'
                    }
                },
                {
                    id: 'none',
                    name: 'no category',
                    active: true
                }
            ]);

            expect(reasons.map(function(reason) {
                return reason.id;
            })).toEqual(['a', 'b']);
        });
    });

    describe('indexById', function() {

        it('should index a list by id', function() {
            expect(indexById([{
                id: 'a',
                name: 'A'
            }])).toEqual({
                a: {
                    id: 'a',
                    name: 'A'
                }
            });
        });
    });
});
