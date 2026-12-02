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

import { useState } from 'react';
import { toast } from 'react-toastify';
import { fieldErrorFromResponse } from '../admin-vaccine-forecasting-helper-functions';

const UNKNOWN_ERROR = 'adminVaccineForecasting.error.unknown';

const messageOf = (response, formatMessage) => fieldErrorFromResponse(response, []).message
    || formatMessage(UNKNOWN_ERROR);

/**
 * State of an add or edit modal: the values, client and API errors, and the save. Values are null
 * while the modal is closed. A rejected save keeps the modal open with the values entered; the
 * API's message goes under the field it concerns, or above the form.
 */
export const useConfigurationEditor = ({
    validate, toPayload, create, update, fieldNames, onSaved, loadingModalService, formatMessage, savedMessageKey
}) => {
    const [values, setValues] = useState(null);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);

    const open = (initialValues) => {
        setValues(initialValues);
        setErrors({});
        setFormError(null);
    };

    const close = () => setValues(null);

    const change = (name, value) => {
        setValues({ ...values, [name]: value });
        setErrors({ ...errors, [name]: undefined });
        setFormError(null);
    };

    const submit = () => {
        const found = validate(values);
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }

        setErrors({});
        setFormError(null);

        const payload = toPayload(values);
        loadingModalService.open();
        // The reload runs under the same loading modal, which is closed once the list is back.
        (payload.id ? update(payload) : create(payload))
            .then(() => {
                close();
                toast.success(formatMessage(savedMessageKey));
                return onSaved();
            }, (response) => {
                const { field, message } = fieldErrorFromResponse(response, fieldNames);
                const text = message || formatMessage(UNKNOWN_ERROR);
                if (field) {
                    setErrors({ [field]: { message: text } });
                } else {
                    setFormError(text);
                }
            })
            .finally(() => loadingModalService.close());
    };

    return { values, errors, formError, open, close, change, submit };
};

/**
 * State of a delete confirmation. A refused delete, such as a segment still in use, keeps the
 * dialog open with the API's message.
 */
export const useConfigurationDeletion = ({
    remove, onDeleted, loadingModalService, formatMessage, deletedMessageKey
}) => {
    const [item, setItem] = useState(null);
    const [error, setError] = useState(null);

    const open = (toDelete) => {
        setItem(toDelete);
        setError(null);
    };

    const close = () => setItem(null);

    const confirm = () => {
        loadingModalService.open();
        remove(item)
            .then(() => {
                close();
                toast.success(formatMessage(deletedMessageKey));
                return onDeleted();
            }, (response) => setError(messageOf(response, formatMessage)))
            .finally(() => loadingModalService.close());
    };

    return { item, error, open, close, confirm };
};
