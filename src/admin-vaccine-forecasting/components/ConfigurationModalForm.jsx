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

const toInputValue = (value) => (value === undefined || value === null ? '' : String(value));

const errorText = (error, formatMessage) => (error.message || formatMessage(error.key, error.params));

const FieldInput = ({ field, value, invalid, onChange, formatMessage }) => {
    const className = `text-field ${invalid ? 'invalid-field' : ''}`;
    const handleChange = (event) => onChange(field.name, event.target.value);

    if (field.type === 'select') {
        return (
            <select
                className={className}
                value={toInputValue(value)}
                onChange={handleChange}
                disabled={field.disabled}
            >
                <option value=''>{formatMessage('adminVaccineForecasting.select')}</option>
                {field.options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        );
    }

    if (field.type === 'textarea') {
        return (
            <textarea
                className={`${className} description-field`}
                value={toInputValue(value)}
                onChange={handleChange}
                maxLength={field.maxLength}
            />
        );
    }

    // Numbers are typed as text, so that "1,5" reaches the validator instead of being dropped by the browser.
    return (
        <input
            className={className}
            value={toInputValue(value)}
            onChange={handleChange}
            inputMode={field.type === 'number' ? 'decimal' : undefined}
            maxLength={field.maxLength}
        />
    );
};

/**
 * Add or edit form of one configuration item. Errors are keyed by field name; each is a message
 * key with parameters from the client checks, or a message from the API.
 */
const ConfigurationModalForm = ({
    title, submitText, fields, values, errors, formError, onChange, onSubmit, onCancel, formatMessage
}) => (
    <div className='page-container'>
        <div className='page-header-responsive'>
            <h2>{title}</h2>
        </div>
        <div className='page-content element-create-form'>
            <div className='section'>
                {formError && <p className='invalid-name'>{formError}</p>}
                {fields.map((field) => (
                    <div key={field.name}>
                        <div>
                            <strong className={field.required ? 'is-required' : ''}>
                                {formatMessage(field.labelKey)}
                            </strong>
                        </div>
                        <div className='field-full-width'>
                            <div className={errors[field.name] ? 'exclamation-mark' : ''}>
                                <FieldInput
                                    field={field}
                                    value={values[field.name]}
                                    invalid={!!errors[field.name]}
                                    onChange={onChange}
                                    formatMessage={formatMessage}
                                />
                            </div>
                        </div>
                        {errors[field.name] &&
                            <p className='invalid-name'>{errorText(errors[field.name], formatMessage)}</p>}
                    </div>
                ))}
            </div>
        </div>
        <div className='bottom-bar'>
            <div>
                <button type='button' className='secondary' onClick={onCancel}>
                    <span>{formatMessage('adminVaccineForecasting.cancel')}</span>
                </button>
            </div>
            <div>
                <button type='button' className='primary' onClick={onSubmit}>
                    {submitText}
                </button>
            </div>
        </div>
    </div>
);

export default ConfigurationModalForm;
