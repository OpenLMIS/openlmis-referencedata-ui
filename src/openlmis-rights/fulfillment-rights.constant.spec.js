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

describe('FULFILLMENT_RIGHTS', function() {

    beforeEach(function() {
        module('openlmis-rights');

        inject(function($injector) {
            this.FULFILLMENT_RIGHTS = $injector.get('FULFILLMENT_RIGHTS');
        });
    });

    it('should name the rights defined by the referencedata service', function() {
        expect(this.FULFILLMENT_RIGHTS).toEqual({
            ORDERS_EDIT: 'ORDERS_EDIT',
            ORDERS_VIEW: 'ORDERS_VIEW',
            ORDERS_TRANSFER: 'ORDERS_TRANSFER',
            PODS_MANAGE: 'PODS_MANAGE',
            PODS_VIEW: 'PODS_VIEW',
            SHIPMENTS_EDIT: 'SHIPMENTS_EDIT',
            SHIPMENTS_VIEW: 'SHIPMENTS_VIEW',
            TRANSFERS_VIEW: 'TRANSFERS_VIEW',
            TRANSFERS_REQUEST: 'TRANSFERS_REQUEST',
            TRANSFERS_SEND: 'TRANSFERS_SEND',
            TRANSFERS_RECEIVE: 'TRANSFERS_RECEIVE'
        });
    });

});
