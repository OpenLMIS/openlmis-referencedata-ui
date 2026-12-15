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
    SUPPLY_RATIO_TYPES,
    fieldErrorFromResponse,
    indexById,
    orderableLabel,
    toForecastingSettingPayload,
    toPopulationSegmentPayload,
    toSupplyRatioPayload,
    validateForecastingSetting,
    validatePopulationSegment,
    validateSupplyRatio
} from './admin-vaccine-forecasting-helper-functions';

describe('admin vaccine forecasting helpers', function() {

    var PREFIX = 'adminVaccineForecasting.error.';

    beforeEach(function() {
        this.segment = {
            code: 'CHB1',
            name: 'Children below 1',
            description: '',
            populationPercentage: '3.5'
        };
        this.setting = {
            orderableId: 'orderable-id',
            populationSegmentId: 'segment-id',
            dosesPerTarget: '1',
            coveragePercentage: '95',
            wastagePercentage: '50',
            bufferMonths: '1'
        };
        this.supplyRatio = {
            vaccineOrderableId: 'vaccine-id',
            supplyOrderableId: 'supply-id',
            type: 'DOSE',
            ratio: '1.11'
        };
    });

    describe('validatePopulationSegment', function() {

        it('should accept a valid segment', function() {
            expect(validatePopulationSegment(this.segment)).toEqual({});
        });

        it('should require a code, a name and a population percentage', function() {
            expect(validatePopulationSegment({
                code: ' ',
                name: '',
                populationPercentage: ''
            })).toEqual({
                code: {
                    key: PREFIX + 'required'
                },
                name: {
                    key: PREFIX + 'required'
                },
                populationPercentage: {
                    key: PREFIX + 'required'
                }
            });
        });

        it('should refuse a code longer than 50 characters', function() {
            this.segment.code = new Array(52).join('x');

            expect(validatePopulationSegment(this.segment)).toEqual({
                code: {
                    key: PREFIX + 'maxLength',
                    params: {
                        max: '50'
                    }
                }
            });
        });

        it('should refuse a name longer than 255 characters', function() {
            this.segment.name = new Array(257).join('x');

            expect(validatePopulationSegment(this.segment).name.key).toEqual(PREFIX + 'maxLength');
        });

        it('should refuse a population percentage above 100', function() {
            this.segment.populationPercentage = '100.01';

            expect(validatePopulationSegment(this.segment)).toEqual({
                populationPercentage: {
                    key: PREFIX + 'range',
                    params: {
                        min: '0',
                        max: '100'
                    }
                }
            });
        });

        it('should accept a population percentage of 0 and of 100', function() {
            this.segment.populationPercentage = '0';

            expect(validatePopulationSegment(this.segment)).toEqual({});

            this.segment.populationPercentage = '100';

            expect(validatePopulationSegment(this.segment)).toEqual({});
        });

        it('should accept a percentage given as a number when editing a saved segment', function() {
            this.segment.populationPercentage = 3.5;

            expect(validatePopulationSegment(this.segment)).toEqual({});
        });
    });

    describe('validateForecastingSetting', function() {

        it('should accept a valid setting', function() {
            expect(validateForecastingSetting(this.setting)).toEqual({});
        });

        it('should require the product and the segment', function() {
            this.setting.orderableId = '';
            this.setting.populationSegmentId = undefined;

            expect(validateForecastingSetting(this.setting)).toEqual({
                orderableId: {
                    key: PREFIX + 'required'
                },
                populationSegmentId: {
                    key: PREFIX + 'required'
                }
            });
        });

        it('should refuse a wastage of 100', function() {
            this.setting.wastagePercentage = '100';

            expect(validateForecastingSetting(this.setting)).toEqual({
                wastagePercentage: {
                    key: PREFIX + 'rangeBelow',
                    params: {
                        min: '0',
                        max: '100'
                    }
                }
            });
        });

        it('should accept a wastage of 99.99', function() {
            this.setting.wastagePercentage = '99.99';

            expect(validateForecastingSetting(this.setting)).toEqual({});
        });

        it('should refuse doses per target of 0', function() {
            this.setting.dosesPerTarget = '0';

            expect(validateForecastingSetting(this.setting)).toEqual({
                dosesPerTarget: {
                    key: PREFIX + 'range',
                    params: {
                        min: '1',
                        max: '2147483647'
                    }
                }
            });
        });

        it('should refuse doses per target beyond what the API can hold', function() {
            this.setting.dosesPerTarget = '2147483648';

            expect(validateForecastingSetting(this.setting).dosesPerTarget.key).toEqual(PREFIX + 'range');

            this.setting.dosesPerTarget = '2147483647';

            expect(validateForecastingSetting(this.setting)).toEqual({});
        });

        it('should refuse doses per target that are not a whole number', function() {
            this.setting.dosesPerTarget = '1.5';

            expect(validateForecastingSetting(this.setting)).toEqual({
                dosesPerTarget: {
                    key: PREFIX + 'integer'
                }
            });
        });

        it('should refuse buffer months above 12', function() {
            this.setting.bufferMonths = '12.5';

            expect(validateForecastingSetting(this.setting)).toEqual({
                bufferMonths: {
                    key: PREFIX + 'range',
                    params: {
                        min: '0',
                        max: '12'
                    }
                }
            });
        });

        it('should refuse a decimal comma', function() {
            this.setting.coveragePercentage = '1,5';

            expect(validateForecastingSetting(this.setting)).toEqual({
                coveragePercentage: {
                    key: PREFIX + 'number'
                }
            });
        });

        it('should refuse more than two decimal places', function() {
            this.setting.coveragePercentage = '12.345';

            expect(validateForecastingSetting(this.setting)).toEqual({
                coveragePercentage: {
                    key: PREFIX + 'decimals',
                    params: {
                        decimals: '2'
                    }
                }
            });
        });

        it('should refuse a negative coverage as out of range', function() {
            this.setting.coveragePercentage = '-1';

            expect(validateForecastingSetting(this.setting).coveragePercentage.key).toEqual(PREFIX + 'range');
        });

        it('should require buffer months', function() {
            this.setting.bufferMonths = '';

            expect(validateForecastingSetting(this.setting)).toEqual({
                bufferMonths: {
                    key: PREFIX + 'required'
                }
            });
        });

        it('should accept no buffer', function() {
            this.setting.bufferMonths = '0';

            expect(validateForecastingSetting(this.setting)).toEqual({});
        });

        it('should accept a buffer below one month', function() {
            this.setting.bufferMonths = '0.1';

            expect(validateForecastingSetting(this.setting)).toEqual({});
        });
    });

    describe('validateSupplyRatio', function() {

        it('should accept a valid ratio', function() {
            expect(validateSupplyRatio(this.supplyRatio)).toEqual({});
        });

        it('should refuse the same product as vaccine and supply', function() {
            this.supplyRatio.supplyOrderableId = 'vaccine-id';

            expect(validateSupplyRatio(this.supplyRatio)).toEqual({
                supplyOrderableId: {
                    key: PREFIX + 'sameOrderable'
                }
            });
        });

        it('should refuse a ratio of 0', function() {
            this.supplyRatio.ratio = '0';

            expect(validateSupplyRatio(this.supplyRatio)).toEqual({
                ratio: {
                    key: PREFIX + 'rangeAbove',
                    params: {
                        min: '0',
                        max: '100'
                    }
                }
            });
        });

        it('should accept a ratio of 100', function() {
            this.supplyRatio.ratio = '100';

            expect(validateSupplyRatio(this.supplyRatio)).toEqual({});
        });

        it('should refuse more than four decimal places', function() {
            this.supplyRatio.ratio = '0.00001';

            expect(validateSupplyRatio(this.supplyRatio)).toEqual({
                ratio: {
                    key: PREFIX + 'decimals',
                    params: {
                        decimals: '4'
                    }
                }
            });
        });

        it('should refuse an unknown type', function() {
            this.supplyRatio.type = 'CRATE';

            expect(validateSupplyRatio(this.supplyRatio)).toEqual({
                type: {
                    key: PREFIX + 'required'
                }
            });
        });

        it('should offer the three types of the API', function() {
            expect(SUPPLY_RATIO_TYPES).toEqual(['DOSE', 'VIAL', 'BOX']);
        });
    });

    describe('toPopulationSegmentPayload', function() {

        it('should send numbers as numbers, trimmed text and an empty description as null', function() {
            expect(toPopulationSegmentPayload({
                id: 'segment-id',
                code: 'CHB1 ',
                name: ' Children below 1',
                description: '',
                populationPercentage: '3.5',
                errors: {}
            })).toEqual({
                id: 'segment-id',
                code: 'CHB1',
                name: 'Children below 1',
                description: null,
                populationPercentage: 3.5
            });
        });

        it('should leave the id out of a new segment', function() {
            expect(toPopulationSegmentPayload(this.segment).hasOwnProperty('id')).toBe(false);
        });
    });

    describe('toForecastingSettingPayload', function() {

        it('should send the program and numbers as numbers, zero included', function() {
            expect(toForecastingSettingPayload({
                orderableId: 'orderable-id',
                populationSegmentId: 'segment-id',
                dosesPerTarget: '2',
                coveragePercentage: '95',
                wastagePercentage: '0',
                bufferMonths: '0',
                errors: {}
            }, 'program-id')).toEqual({
                programId: 'program-id',
                orderableId: 'orderable-id',
                populationSegmentId: 'segment-id',
                dosesPerTarget: 2,
                coveragePercentage: 95,
                wastagePercentage: 0,
                bufferMonths: 0
            });
        });

        it('should keep the id and send buffer months as a number', function() {
            this.setting.id = 'setting-id';
            this.setting.bufferMonths = '1.5';

            var payload = toForecastingSettingPayload(this.setting, 'program-id');

            expect(payload.id).toEqual('setting-id');
            expect(payload.bufferMonths).toBe(1.5);
        });
    });

    describe('toSupplyRatioPayload', function() {

        it('should send the ratio as a number and nothing else', function() {
            this.supplyRatio.id = 'ratio-id';
            this.supplyRatio.vaccineName = 'BCG';

            expect(toSupplyRatioPayload(this.supplyRatio)).toEqual({
                id: 'ratio-id',
                vaccineOrderableId: 'vaccine-id',
                supplyOrderableId: 'supply-id',
                type: 'DOSE',
                ratio: 1.11
            });
        });
    });

    describe('fieldErrorFromResponse', function() {

        it('should put a taken commodity type under the product', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.forecastingSetting.commodityType.taken',
                    message: 'Product taken.'
                }
            }, ['orderableId', 'populationSegmentId'])).toEqual({
                field: 'orderableId',
                message: 'Product taken.'
            });
        });

        it('should put a duplicated code under the code', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.populationSegment.code.duplicated',
                    message: 'Duplicated.'
                }
            }, ['code', 'name']).field).toEqual('code');
        });

        it('should put a duplicated supply ratio under the supply', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.supplyRatio.duplicated',
                    message: 'Duplicated.'
                }
            }, ['vaccineOrderableId', 'supplyOrderableId']).field).toEqual('supplyOrderableId');
        });

        it('should show a supply ratio product not found at the form level', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.supplyRatio.orderable.notFound',
                    message: 'Orderable not found for ID: vaccine-id.'
                }
            }, ['vaccineOrderableId', 'supplyOrderableId'])).toEqual({
                field: null,
                message: 'Orderable not found for ID: vaccine-id.'
            });
        });

        it('should find the field a validation error names', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.validation.field.invalid',
                    message: 'Invalid value of wastagePercentage: must be less than 100.'
                }
            }, ['coveragePercentage', 'wastagePercentage'])).toEqual({
                field: 'wastagePercentage',
                message: 'Invalid value of wastagePercentage: must be less than 100.'
            });
        });

        it('should match a field name only as a whole word', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.validation.field.invalid',
                    message: 'Invalid value of percentage: must not be null.'
                }
            }, ['coveragePercentage']).field).toBe(null);
        });

        it('should show an in-use segment at the form level', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.populationSegment.inUse',
                    message: 'In use.'
                }
            }, ['code'])).toEqual({
                field: null,
                message: 'In use.'
            });
        });

        it('should not name a field the form does not show', function() {
            expect(fieldErrorFromResponse({
                data: {
                    messageKey: 'buq.error.forecastingSetting.commodityType.taken',
                    message: 'Taken.'
                }
            }, ['code']).field).toBe(null);
        });

        it('should return no message for a response without a body', function() {
            expect(fieldErrorFromResponse({
                status: 500
            }, ['code'])).toEqual({
                field: null,
                message: null
            });
            expect(fieldErrorFromResponse(undefined, ['code'])).toEqual({
                field: null,
                message: null
            });
        });

        it('should map every semantic error of the configuration API that names one field', function() {
            expect(Object.keys(API_ERROR_FIELDS).length).toBe(9);
        });
    });

    describe('indexById', function() {

        it('should index items by their id', function() {
            expect(indexById([{
                id: 'a',
                name: 'A'
            }, {
                id: 'b'
            }])).toEqual({
                a: {
                    id: 'a',
                    name: 'A'
                },
                b: {
                    id: 'b'
                }
            });
        });
    });

    describe('orderableLabel', function() {

        it('should show the product code and name', function() {
            expect(orderableLabel({
                id: 'orderable-id',
                productCode: 'C100',
                fullProductName: 'BCG'
            }, 'orderable-id')).toEqual('C100 - BCG');
        });

        it('should fall back to the id when the orderable is unknown', function() {
            expect(orderableLabel(undefined, 'orderable-id')).toEqual('orderable-id');
        });
    });
});
