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

describe('CommodityTypeListController', function() {

    beforeEach(function() {
        module('admin-commodity-type-list');

        inject(function($injector) {
            this.$controller = $injector.get('$controller');
            this.$state = $injector.get('$state');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
        });

        this.commodityTypes = [
            new this.CommodityTypeDataBuilder().build(),
            new this.CommodityTypeDataBuilder().build()
        ];

        this.vm = this.$controller('CommodityTypeListController', {
            commodityTypes: this.commodityTypes,
            $stateParams: {
                page: 2,
                size: 10,
                name: 'bc',
                classificationId: '512'
            }
        });
        this.vm.$onInit();

        spyOn(this.$state, 'go').andReturn();
    });

    it('should expose the commodity types and the filters from the URL', function() {
        expect(this.vm.commodityTypes).toEqual(this.commodityTypes);
        expect(this.vm.name).toEqual('bc');
        expect(this.vm.classificationId).toEqual('512');
    });

    it('should offer sorting by the columns the server can sort by', function() {
        expect(this.vm.sortOptions).toEqual({
            'adminCommodityTypeList.name': ['name'],
            'adminCommodityTypeList.classificationSystem': ['classificationSystem'],
            'adminCommodityTypeList.classificationId': ['classificationId'],
            'adminCommodityTypeList.parent': ['parent.name']
        });
    });

    it('should search with the filters from the first page', function() {
        this.vm.name = 'polio';
        this.vm.classificationId = '516';

        this.vm.search();

        expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.commodityTypes', {
            page: 0,
            size: 10,
            name: 'polio',
            classificationId: '516'
        }, {
            reload: true
        });
    });

    it('should drop empty filters', function() {
        this.vm.name = '';
        this.vm.classificationId = '';

        this.vm.search();

        expect(this.$state.go).toHaveBeenCalledWith('openlmis.administration.commodityTypes', {
            page: 0,
            size: 10,
            name: null,
            classificationId: null
        }, {
            reload: true
        });
    });
});
