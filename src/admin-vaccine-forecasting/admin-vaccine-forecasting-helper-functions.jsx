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

const ERROR = 'adminVaccineForecasting.error.';

// A leading minus is accepted so that a negative value reads as out of range, not as "not a number".
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

export const SUPPLY_RATIO_TYPES = ['DOSE', 'VIAL', 'BOX'];

/**
 * Configuration API errors that concern one form field, by message key. The fields are the request
 * body's property names, which the forms use as input names.
 */
export const API_ERROR_FIELDS = {
    'buq.error.populationSegment.code.duplicated': 'code',
    'buq.error.forecastingSetting.duplicated': 'orderableId',
    'buq.error.forecastingSetting.orderable.notFound': 'orderableId',
    'buq.error.forecastingSetting.commodityType.missing': 'orderableId',
    'buq.error.forecastingSetting.commodityType.taken': 'orderableId',
    'buq.error.forecastingSetting.populationSegment.notFound': 'populationSegmentId',
    'buq.error.supplyRatio.duplicated': 'supplyOrderableId',
    'buq.error.supplyRatio.sameOrderable': 'supplyOrderableId',
    'buq.error.supplyRatio.orderable.notFound': 'supplyOrderableId',
    'buq.error.supplyRatio.commodityType.missing': 'supplyOrderableId'
};

const VALIDATION_ERROR_KEY = 'buq.error.validation.field.invalid';

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === '';

const error = (key, params) => (params ? { key: ERROR + key, params } : { key: ERROR + key });

const checkText = (value, maxLength) => {
    if (isEmpty(value)) {
        return error('required');
    }
    if (String(value).trim().length > maxLength) {
        return error('maxLength', { max: String(maxLength) });
    }
    return undefined;
};

/*
 * Bounds mirror the API's bean constraints. Message parameters are strings because the message
 * service treats a falsy parameter, such as 0, as missing.
 */
const checkNumber = (value, { required = true, min, max, minExclusive, maxExclusive, decimals, integer }) => {
    if (isEmpty(value)) {
        return required ? error('required') : undefined;
    }

    const text = String(value).trim();
    if (!NUMBER_PATTERN.test(text)) {
        return error('number');
    }

    const fraction = text.split('.')[1] || '';
    if (integer && fraction.length) {
        return error('integer');
    }

    const number = Number(text);
    const belowMin = minExclusive ? number <= min : number < min;
    const aboveMax = max !== undefined && (maxExclusive ? number >= max : number > max);
    if (belowMin || aboveMax) {
        if (max === undefined) {
            return error('minimum', { min: String(min) });
        }
        if (minExclusive) {
            return error('rangeAbove', { min: String(min), max: String(max) });
        }
        if (maxExclusive) {
            return error('rangeBelow', { min: String(min), max: String(max) });
        }
        return error('range', { min: String(min), max: String(max) });
    }

    if (!integer && fraction.length > decimals) {
        return error('decimals', { decimals: String(decimals) });
    }
    return undefined;
};

const checkRequired = (value) => (isEmpty(value) ? error('required') : undefined);

const withoutEmpty = (errors) => Object.keys(errors)
    .filter((field) => errors[field])
    .reduce((result, field) => ({ ...result, [field]: errors[field] }), {});

const PERCENTAGE = { min: 0, max: 100, decimals: 2 };

export const validatePopulationSegment = (values) => withoutEmpty({
    code: checkText(values.code, 50),
    name: checkText(values.name, 255),
    populationPercentage: checkNumber(values.populationPercentage, PERCENTAGE)
});

export const validateForecastingSetting = (values) => withoutEmpty({
    orderableId: checkRequired(values.orderableId),
    populationSegmentId: checkRequired(values.populationSegmentId),
    dosesPerTarget: checkNumber(values.dosesPerTarget, { min: 1, integer: true }),
    coveragePercentage: checkNumber(values.coveragePercentage, PERCENTAGE),
    wastagePercentage: checkNumber(values.wastagePercentage, { ...PERCENTAGE, maxExclusive: true }),
    bufferMonths: checkNumber(values.bufferMonths, { required: false, min: 0, max: 12, decimals: 2 })
});

export const validateSupplyRatio = (values) => {
    const sameOrderable = !isEmpty(values.supplyOrderableId)
        && values.supplyOrderableId === values.vaccineOrderableId;

    return withoutEmpty({
        vaccineOrderableId: checkRequired(values.vaccineOrderableId),
        supplyOrderableId: sameOrderable ? error('sameOrderable') : checkRequired(values.supplyOrderableId),
        type: SUPPLY_RATIO_TYPES.indexOf(values.type) === -1 ? error('required') : undefined,
        ratio: checkNumber(values.ratio, { min: 0, minExclusive: true, max: 100, decimals: 4 })
    });
};

const toNumberOrNull = (value) => (isEmpty(value) ? null : Number(value));

const toTextOrNull = (value) => (isEmpty(value) ? null : String(value).trim());

const withId = (id, payload) => (id ? { id, ...payload } : payload);

export const toPopulationSegmentPayload = (values) => withId(values.id, {
    code: toTextOrNull(values.code),
    name: toTextOrNull(values.name),
    description: toTextOrNull(values.description),
    populationPercentage: toNumberOrNull(values.populationPercentage)
});

export const toForecastingSettingPayload = (values, programId) => withId(values.id, {
    programId,
    orderableId: values.orderableId,
    populationSegmentId: values.populationSegmentId,
    dosesPerTarget: toNumberOrNull(values.dosesPerTarget),
    coveragePercentage: toNumberOrNull(values.coveragePercentage),
    wastagePercentage: toNumberOrNull(values.wastagePercentage),
    bufferMonths: toNumberOrNull(values.bufferMonths)
});

export const toSupplyRatioPayload = (values) => withId(values.id, {
    vaccineOrderableId: values.vaccineOrderableId,
    supplyOrderableId: values.supplyOrderableId,
    type: values.type,
    ratio: toNumberOrNull(values.ratio)
});

/**
 * Finds the form field a rejected configuration request concerns. The API returns one error at a
 * time and names no field, so the field comes from the message key or, for a bean validation
 * error, from the property name the message contains. A field the form doesn't show, or none,
 * gives null: the message then belongs to the form as a whole.
 */
export const fieldErrorFromResponse = (response, fieldNames) => {
    const data = response && response.data;
    const messageKey = data && data.messageKey;
    const message = (data && data.message) || null;

    let field = API_ERROR_FIELDS[messageKey];
    if (!field && messageKey === VALIDATION_ERROR_KEY && message) {
        field = fieldNames.find((name) => new RegExp(`\\b${name}\\b`).test(message));
    }

    return {
        field: field && fieldNames.indexOf(field) !== -1 ? field : null,
        message
    };
};

export const indexById = (items) => items.reduce((result, item) => ({ ...result, [item.id]: item }), {});

export const orderableLabel = (orderable, id) => (orderable
    ? `${orderable.productCode} - ${orderable.fullProductName}`
    : id);
