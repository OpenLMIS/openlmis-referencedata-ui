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

const ERROR = 'vaccineForecast.error.';

// A leading minus is accepted so that a negative value reads as out of range, not as "not a number".
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

// The catchment population is a Java int in the API.
const MAX_INTEGER = 2147483647;

// Forecasts reuse the rejection reasons of the BUQ category.
const REJECTION_REASON_CATEGORY = 'BUQ';

export const FORECAST_STATUS = {
    DRAFT: 'DRAFT',
    REJECTED: 'REJECTED',
    SUBMITTED: 'SUBMITTED',
    AUTHORIZED: 'AUTHORIZED',
    IN_APPROVAL: 'IN_APPROVAL',
    APPROVED: 'APPROVED'
};

export const SEARCH_STATUSES = Object.keys(FORECAST_STATUS);

export const FORECAST_RIGHTS = {
    prepare: 'VACCINE_FORECAST_PREPARE',
    submit: 'VACCINE_FORECAST_SUBMIT',
    authorize: 'VACCINE_FORECAST_AUTHORIZE',
    approve: 'VACCINE_FORECAST_APPROVE'
};

/**
 * Forecast API errors that concern one form field, by message key.
 */
export const API_ERROR_FIELDS = {
    'buq.error.forecast.catchmentPopulation.required': 'catchmentPopulation',
    'buq.error.forecast.catchmentPopulation.invalid': 'catchmentPopulation',
    'buq.error.forecast.rejection.reasonRequired': 'rejectionReasonIds'
};

// Each status's actions, with the right that each needs.
const ACTIONS_BY_STATUS = {
    DRAFT: [['prepare', 'prepare'], ['submit', 'submit'], ['delete', 'prepare']],
    REJECTED: [['prepare', 'prepare'], ['submit', 'submit']],
    SUBMITTED: [['authorize', 'authorize']],
    AUTHORIZED: [['approve', 'approve'], ['reject', 'approve']],
    IN_APPROVAL: [['approve', 'approve'], ['reject', 'approve']],
    APPROVED: []
};

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === '';

const error = (key, params) => (params ? { key: ERROR + key, params } : { key: ERROR + key });

/*
 * Message parameters are strings because the message service treats a falsy parameter, such as 0,
 * as missing.
 */
const checkInteger = (value, min, max) => {
    if (isEmpty(value)) {
        return error('required');
    }
    const text = String(value).trim();
    if (!NUMBER_PATTERN.test(text)) {
        return error('number');
    }
    if (text.includes('.')) {
        return error('integer');
    }
    const number = Number(text);
    if (number < min || number > max) {
        return error('range', { min: String(min), max: String(max) });
    }
    return undefined;
};

const checkRequired = (value) => (isEmpty(value) ? error('required') : undefined);

const withoutEmpty = (errors) => Object.keys(errors)
    .filter((field) => errors[field])
    .reduce((result, field) => ({ ...result, [field]: errors[field] }), {});

/**
 * The wastage factor, 100 / (100 - wastage percentage), rounded to two decimals for display.
 */
export const wastageFactor = (wastagePercentage) => {
    if (wastagePercentage === undefined || wastagePercentage === null) {
        return null;
    }
    return (100 / (100 - Number(wastagePercentage))).toFixed(2);
};

const byProductCode = (left, right) => {
    if (left.productCode && !right.productCode) {
        return -1;
    }
    if (!left.productCode && right.productCode) {
        return 1;
    }
    return left.productCode.localeCompare(right.productCode) || left.orderableId.localeCompare(right.orderableId);
};

/**
 * The vaccine and supply line items, each named from its orderable and sorted by product code;
 * the API returns them in no defined order. An unknown product goes last, named by its id.
 */
export const sortLineItems = (lineItems, orderablesById) => {
    const named = (lineItems || []).map((item) => {
        const orderable = orderablesById[item.orderableId];
        return {
            ...item,
            productCode: orderable ? orderable.productCode : '',
            productName: orderable ? orderable.fullProductName : item.orderableId
        };
    });
    return {
        vaccines: named.filter((item) => item.type === 'VACCINE').sort(byProductCode),
        supplies: named.filter((item) => item.type === 'SUPPLY').sort(byProductCode)
    };
};

/**
 * The actions offered on a forecast in this status to a user with these rights. The server makes
 * the final check: approval is scoped by supervisory node, which the permission strings don't show.
 */
export const availableActions = (status, rights) => (ACTIONS_BY_STATUS[status] || [])
    .filter(([, right]) => rights[right])
    .map(([action]) => action);

const holds = (permission, rights) => rights.includes(permission.right);

/**
 * The forecast rights the user holds for this facility and program.
 */
export const rightsFor = (permissions, facilityId, programId) => Object.keys(FORECAST_RIGHTS)
    .reduce((result, name) => ({
        ...result,
        [name]: permissions.some((permission) => permission.right === FORECAST_RIGHTS[name]
            && permission.facilityId === facilityId && permission.programId === programId)
    }), {});

/**
 * The facilities where the user holds one of the rights, in the order given.
 */
export const permittedFacilities = (permissions, rights, facilities) => {
    const ids = permissions.filter((permission) => holds(permission, rights))
        .map((permission) => permission.facilityId);
    return facilities.filter((facility) => ids.includes(facility.id));
};

/**
 * The programs where the user holds one of the rights, at the facility when one is given.
 */
export const permittedPrograms = (permissions, rights, programs, facilityId) => {
    const ids = permissions
        .filter((permission) => holds(permission, rights) && (!facilityId || permission.facilityId === facilityId))
        .map((permission) => permission.programId);
    return programs.filter((program) => ids.includes(program.id));
};

export const validatePrepare = (values) => withoutEmpty({
    facilityId: checkRequired(values.facilityId),
    programId: checkRequired(values.programId),
    targetYear: checkInteger(values.targetYear, 1900, 2999),
    catchmentPopulation: isEmpty(values.catchmentPopulation)
        ? undefined
        : checkInteger(values.catchmentPopulation, 0, MAX_INTEGER)
});

/**
 * The prepare request body. An empty catchment population is null, so that the API takes the
 * facility's own.
 */
export const toPrepareRequest = (values) => ({
    facilityId: values.facilityId,
    programId: values.programId,
    targetYear: Number(values.targetYear),
    catchmentPopulation: isEmpty(values.catchmentPopulation) ? null : Number(values.catchmentPopulation)
});

export const validateReject = (values) => withoutEmpty({
    rejectionReasonIds: values.rejectionReasonIds && values.rejectionReasonIds.length
        ? undefined
        : error('reasonRequired')
});

/**
 * The form field an API error concerns, or null for an error of the whole form, and the API's
 * message, already localised by the server; null when the response has none.
 */
export const fieldErrorFromResponse = (response) => {
    const data = response?.data;
    return {
        field: (data && API_ERROR_FIELDS[data.messageKey]) || null,
        message: data?.message || null
    };
};

/**
 * The status changes oldest first. A rejection's reasons are named; one that is no longer known
 * is shown by its id.
 */
export const statusHistory = (statusChanges, reasonsById) => (statusChanges || [])
    .slice()
    .sort((left, right) => new Date(left.occurredDate) - new Date(right.occurredDate))
    .map((change) => ({
        status: change.status,
        occurredDate: change.occurredDate,
        rejection: change.rejection
            ? {
                reasons: change.rejection.rejectionReasonIds.map((id) => reasonsById[id]?.name || id),
                generalComments: change.rejection.generalComments
            }
            : null
    }));

export const rejectionReasonsFor = (reasons) => reasons
    .filter((reason) => reason.active && reason.rejectionReasonCategory?.code === REJECTION_REASON_CATEGORY)
    .sort((left, right) => left.name.localeCompare(right.name));

export const indexById = (list) => list.reduce((result, item) => ({ ...result, [item.id]: item }), {});
