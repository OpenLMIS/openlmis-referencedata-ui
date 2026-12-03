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

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import {
    availableActions,
    fieldErrorFromResponse,
    indexById,
    rejectionReasonsFor,
    rightsFor,
    sortLineItems,
    statusHistory,
    validateReject
} from '../vaccine-forecast-helper-functions';

const UNKNOWN_ERROR = 'vaccineForecast.error.unknown';

const EMPTY_REJECTION = { rejectionReasonIds: [], generalComments: '' };

const uniqueOrderableIds = (forecast) => [...new Set((forecast.lineItems || []).map((item) => item.orderableId))];

/**
 * One forecast: its line items named and split into vaccines and supplies, its status history,
 * the actions its status and the user's rights allow, and the state of the reject and delete
 * dialogs. A transition shows the forecast the API returns; an approval or rejection started from
 * the approval list goes back to it.
 */
const useForecastDetail = ({
    id, productsWithoutSetting, from, filters, forecastService, loadingModalService, referenceData, $state,
    formatMessage
}) => {
    const [forecast, setForecast] = useState(null);
    const [orderablesById, setOrderablesById] = useState({});
    const [allReasons, setAllReasons] = useState([]);
    const [reasonsSettled, setReasonsSettled] = useState(false);
    const [rejectionValues, setRejectionValues] = useState(null);
    const [rejectionErrors, setRejectionErrors] = useState({});
    const [rejectionFormError, setRejectionFormError] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        loadingModalService.open();
        forecastService.get(id)
            .then((loaded) => {
                setForecast(loaded);
                return forecastService.getOrderablesByIds(uniqueOrderableIds(loaded));
            })
            .then((orderables) => setOrderablesById(indexById(orderables)))
            .finally(() => loadingModalService.close());
    }, [id]);

    const rights = useMemo(
        () => (forecast ? rightsFor(referenceData.permissions, forecast.facilityId, forecast.programId) : {}),
        [forecast, referenceData]
    );
    const actions = forecast ? availableActions(forecast.status, rights) : [];

    const needsReasons = !!forecast && (actions.includes('reject')
        || (forecast.statusChanges || []).some((change) => change.rejection));

    useEffect(() => {
        if (needsReasons && !allReasons.length) {
            forecastService.getRejectionReasons()
                .then(setAllReasons)
                .finally(() => setReasonsSettled(true));
        }
    }, [needsReasons]);

    const reasons = useMemo(() => rejectionReasonsFor(allReasons), [allReasons]);
    const lineItems = useMemo(
        () => sortLineItems(forecast ? forecast.lineItems : [], orderablesById),
        [forecast, orderablesById]
    );
    const history = useMemo(
        () => statusHistory(forecast ? forecast.statusChanges : [], indexById(allReasons)),
        [forecast, allReasons]
    );

    // A toast raised while leaving the page would be lost with its container, so it waits for the
    // next page.
    const leaveWithToast = (stateName, params, messageKey) => $state.go(stateName, params)
        .then(() => toast.success(formatMessage(messageKey)));

    // The newest rejection, shown at the top while the forecast is still rejected, once the reason
    // names are in (or have failed to load, which leaves their ids).
    const latestRejection = useMemo(() => {
        const rejections = forecast && forecast.status === 'REJECTED' && reasonsSettled
            ? history.filter((change) => change.rejection)
            : [];
        if (!rejections.length) {
            return null;
        }
        const latest = rejections[rejections.length - 1];
        return { occurredDate: latest.occurredDate, ...latest.rejection };
    }, [forecast, history, reasonsSettled]);

    const listParams = { filters: filters || null };

    const back = () => (from === 'approval'
        ? $state.go('openlmis.vaccineForecasting.approval', { programId: forecast.programId })
        : $state.go('openlmis.vaccineForecasting.forecasts', listParams));

    const finish = (action, updated) => {
        setForecast(updated);
        const messageKey = `vaccineForecast.${action}.done`;
        if (from === 'approval' && (action === 'approve' || action === 'reject')) {
            leaveWithToast('openlmis.vaccineForecasting.approval', { programId: updated.programId }, messageKey);
        } else {
            toast.success(formatMessage(messageKey));
        }
    };

    const run = (action) => {
        loadingModalService.open();
        forecastService[action](id)
            .then((updated) => finish(action, updated))
            .finally(() => loadingModalService.close());
    };

    const rejection = {
        isOpen: !!rejectionValues,
        values: rejectionValues,
        errors: rejectionErrors,
        formError: rejectionFormError,
        open: () => {
            setRejectionValues(EMPTY_REJECTION);
            setRejectionErrors({});
            setRejectionFormError(null);
        },
        close: () => setRejectionValues(null),
        toggleReason: (reasonId) => {
            const chosen = rejectionValues.rejectionReasonIds;
            setRejectionValues({
                ...rejectionValues,
                rejectionReasonIds: chosen.includes(reasonId)
                    ? chosen.filter((chosenId) => chosenId !== reasonId)
                    : chosen.concat(reasonId)
            });
            setRejectionErrors({});
        },
        setComments: (generalComments) => setRejectionValues({ ...rejectionValues, generalComments }),
        submit: () => {
            const found = validateReject(rejectionValues);
            if (Object.keys(found).length) {
                setRejectionErrors(found);
                return;
            }
            setRejectionFormError(null);
            loadingModalService.open();
            forecastService.reject(id, rejectionValues)
                .then((updated) => {
                    setRejectionValues(null);
                    finish('reject', updated);
                }, (response) => {
                    const { field, message } = fieldErrorFromResponse(response);
                    const text = message || formatMessage(UNKNOWN_ERROR);
                    if (field === 'rejectionReasonIds') {
                        setRejectionErrors({ rejectionReasonIds: { message: text } });
                    } else {
                        setRejectionFormError(text);
                    }
                })
                .finally(() => loadingModalService.close());
        }
    };

    const deletion = {
        isOpen: deleting,
        open: () => setDeleting(true),
        close: () => setDeleting(false),
        confirm: () => {
            loadingModalService.open();
            // After a delete the page is left, so only a refused delete closes the dialog here.
            forecastService.remove(id)
                .then(
                    () => leaveWithToast('openlmis.vaccineForecasting.forecasts', listParams, 'vaccineForecast.delete.done'),
                    () => setDeleting(false)
                )
                .finally(() => loadingModalService.close());
        }
    };

    const facilityName = forecast
        ? referenceData.facilities.find((facility) => facility.id === forecast.facilityId)?.name || forecast.facilityId
        : '';
    const programName = forecast
        ? referenceData.programs.find((program) => program.id === forecast.programId)?.name || forecast.programId
        : '';

    return {
        forecast,
        facilityName,
        programName,
        vaccines: lineItems.vaccines,
        supplies: lineItems.supplies,
        productsWithoutSetting: productsWithoutSetting || [],
        history,
        latestRejection,
        actions,
        back,
        reasons,
        run,
        rejection,
        deletion
    };
};

export default useForecastDetail;
