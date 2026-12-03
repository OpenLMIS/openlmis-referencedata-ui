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

const errorText = (error, formatMessage) => (error.message || formatMessage(error.key, error.params));

const Field = ({ name, labelKey, required, hintKey, prepare, formatMessage, children }) => (
    <div className='vaccine-forecast-field'>
        <label htmlFor={`vaccineForecastPrepare-${name}`} className={required ? 'is-required' : ''}>
            {formatMessage(labelKey)}
        </label>
        <div className={prepare.errors[name] ? 'exclamation-mark' : ''}>
            {children}
        </div>
        {hintKey && <p className='vaccine-forecast-hint'>{formatMessage(hintKey)}</p>}
        {prepare.errors[name] && <p className='invalid-name'>{errorText(prepare.errors[name], formatMessage)}</p>}
    </div>
);

const Select = ({ name, options, prepare, formatMessage, disabled }) => (
    <select
        id={`vaccineForecastPrepare-${name}`}
        disabled={disabled}
        value={prepare.values[name]}
        onChange={(event) => prepare.change(name, event.target.value)}
    >
        <option value=''>{formatMessage('vaccineForecast.select')}</option>
        {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
);

// Numbers are typed as text, so that "1,5" reaches the validator instead of being dropped by the browser.
const NumberInput = ({ name, prepare, disabled }) => (
    <input
        id={`vaccineForecastPrepare-${name}`}
        disabled={disabled}
        className={`text-field ${prepare.errors[name] ? 'invalid-field' : ''}`}
        value={prepare.values[name]}
        inputMode='numeric'
        onChange={(event) => prepare.change(name, event.target.value)}
    />
);

/**
 * The prepare form: facility, program, target year and an optional catchment population. Preparing a
 * shown forecast again (`fixed`) leaves only the catchment population to change.
 */
const PrepareForecastModal = ({ prepare, formatMessage, fixed = false }) => {
    const fieldProps = { prepare, formatMessage };
    return (
        <div className='page-container'>
            <div className='page-header-responsive'>
                <h2>{formatMessage('vaccineForecast.prepare.title')}</h2>
            </div>
            <div className='page-content element-create-form'>
                {prepare.formError && <p className='invalid-name'>{prepare.formError}</p>}
                <Field name='facilityId' labelKey='vaccineForecast.facility' required {...fieldProps}>
                    <Select name='facilityId' options={prepare.facilities} disabled={fixed} {...fieldProps} />
                </Field>
                <Field name='programId' labelKey='vaccineForecast.program' required {...fieldProps}>
                    <Select name='programId' options={prepare.programs} disabled={fixed} {...fieldProps} />
                </Field>
                <Field name='targetYear' labelKey='vaccineForecast.targetYear' required {...fieldProps}>
                    <NumberInput name='targetYear' prepare={prepare} disabled={fixed} />
                </Field>
                <Field
                    name='catchmentPopulation'
                    labelKey='vaccineForecast.catchmentPopulation'
                    hintKey='vaccineForecast.prepare.catchmentHint'
                    {...fieldProps}
                >
                    <NumberInput name='catchmentPopulation' prepare={prepare} />
                </Field>
            </div>
            <div className='bottom-bar'>
                <div>
                    <button type='button' className='secondary' onClick={prepare.close}>
                        {formatMessage('vaccineForecast.cancel')}
                    </button>
                </div>
                <div>
                    <button type='button' className='primary' onClick={prepare.submit}>
                        {formatMessage('vaccineForecast.prepare')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PrepareForecastModal;
