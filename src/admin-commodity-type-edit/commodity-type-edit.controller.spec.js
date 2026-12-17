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

describe('CommodityTypeEditController', function() {

    beforeEach(function() {
        module('admin-commodity-type-edit');

        inject(function($injector) {
            this.$controller = $injector.get('$controller');
            this.$rootScope = $injector.get('$rootScope');
            this.$q = $injector.get('$q');
            this.confirmService = $injector.get('confirmService');
            this.stateTrackerService = $injector.get('stateTrackerService');
            this.loadingModalService = $injector.get('loadingModalService');
            this.notificationService = $injector.get('notificationService');
            this.CommodityTypeResource = $injector.get('CommodityTypeResource');
            this.CommodityTypeDataBuilder = $injector.get('CommodityTypeDataBuilder');
        });

        this.parent = new this.CommodityTypeDataBuilder()
            .withName('Vaccines')
            .build();
        this.commodityType = new this.CommodityTypeDataBuilder()
            .withName('BCG')
            .withParent(this.parent)
            .build();
        this.child = new this.CommodityTypeDataBuilder()
            .withName('BCG child')
            .withParent(this.commodityType)
            .build();
        this.grandchild = new this.CommodityTypeDataBuilder()
            .withName('BCG grandchild')
            .withParent(this.child)
            .build();
        this.other = new this.CommodityTypeDataBuilder()
            .withName('antigens')
            .build();

        this.saveDeferred = this.$q.defer();

        spyOn(this.confirmService, 'confirm').andReturn(this.$q.resolve());
        spyOn(this.stateTrackerService, 'goToPreviousState');
        spyOn(this.CommodityTypeResource.prototype, 'update').andReturn(this.saveDeferred.promise);
        spyOn(this.CommodityTypeResource.prototype, 'create').andReturn(this.saveDeferred.promise);
        spyOn(this.loadingModalService, 'open');
        spyOn(this.loadingModalService, 'close');
        spyOn(this.notificationService, 'success');
        spyOn(this.notificationService, 'error');

        this.initController = function(commodityType, hasTradeItems) {
            this.vm = this.$controller('CommodityTypeEditController', {
                commodityType: commodityType,
                allCommodityTypes: [this.parent, this.commodityType, this.child, this.grandchild, this.other],
                hasTradeItems: !!hasTradeItems
            });
            this.vm.$onInit();
        };

        this.save = function() {
            this.vm.save();
            this.$rootScope.$apply();
        };

        this.initController(this.commodityType);
    });

    describe('$onInit', function() {

        it('should expose a copy of the commodity type in edit mode', function() {
            expect(this.vm.editMode).toBe(true);
            expect(this.vm.commodityType).toEqual(this.commodityType);
            expect(this.vm.commodityType).not.toBe(this.commodityType);
            expect(this.vm.originalName).toEqual('BCG');
            expect(this.vm.parentId).toEqual(this.parent.id);
        });

        it('should start empty in add mode', function() {
            this.initController(undefined);

            expect(this.vm.editMode).toBe(false);
            expect(this.vm.commodityType).toEqual({});
            expect(this.vm.parentId).toBeUndefined();
        });

        it('should not offer the edited commodity type or its descendants as the parent', function() {
            expect(this.vm.parents).toEqual([this.parent, this.other]);
        });

        it('should offer every commodity type as the parent of a new one', function() {
            this.initController(undefined);

            expect(this.vm.parents.length).toBe(5);
        });

        it('should lock the classification only when products use it', function() {
            expect(this.vm.classificationLocked).toBe(false);

            this.initController(this.commodityType, true);

            expect(this.vm.classificationLocked).toBe(true);
        });
    });

    describe('save', function() {

        it('should not save if the user does not confirm', function() {
            this.confirmService.confirm.andReturn(this.$q.reject());

            this.save();

            expect(this.CommodityTypeResource.prototype.update).not.toHaveBeenCalled();
        });

        it('should update the commodity type with the selected parent and go back', function() {
            this.vm.commodityType.name = 'BCG 2';
            this.vm.parentId = this.other.id;
            this.saveDeferred.resolve({});

            this.save();

            expect(this.confirmService.confirm)
                .toHaveBeenCalledWith('adminCommodityTypeEdit.save.question', 'adminCommodityTypeEdit.save');

            expect(this.CommodityTypeResource.prototype.update).toHaveBeenCalledWith({
                id: this.commodityType.id,
                name: 'BCG 2',
                classificationSystem: this.commodityType.classificationSystem,
                classificationId: this.commodityType.classificationId,
                parent: {
                    id: this.other.id
                }
            });

            expect(this.notificationService.success).toHaveBeenCalledWith('adminCommodityTypeEdit.save.success');
            expect(this.loadingModalService.close).toHaveBeenCalled();
            expect(this.stateTrackerService.goToPreviousState).toHaveBeenCalled();
        });

        it('should clear the parent', function() {
            this.vm.parentId = null;

            this.save();

            expect(this.CommodityTypeResource.prototype.update.mostRecentCall.args[0].parent).toBeNull();
        });

        it('should create a commodity type', function() {
            this.initController(undefined);
            this.vm.commodityType.name = 'New';
            this.vm.commodityType.classificationSystem = 'UNSPSC';
            this.vm.commodityType.classificationId = '1';
            this.saveDeferred.resolve({});

            this.save();

            expect(this.confirmService.confirm)
                .toHaveBeenCalledWith('adminCommodityTypeEdit.create.question', 'adminCommodityTypeEdit.create');

            expect(this.CommodityTypeResource.prototype.create).toHaveBeenCalledWith({
                id: undefined,
                name: 'New',
                classificationSystem: 'UNSPSC',
                classificationId: '1',
                parent: null
            });

            expect(this.CommodityTypeResource.prototype.update).not.toHaveBeenCalled();
            expect(this.notificationService.success).toHaveBeenCalledWith('adminCommodityTypeEdit.create.success');
        });

        it('should report a classification another commodity type has, without saving', function() {
            this.vm.commodityType.classificationId = this.other.classificationId;

            this.save();

            expect(this.notificationService.error)
                .toHaveBeenCalledWith('adminCommodityTypeEdit.classificationDuplicated');

            expect(this.confirmService.confirm).not.toHaveBeenCalled();
            expect(this.CommodityTypeResource.prototype.update).not.toHaveBeenCalled();
        });

        it('should show the server message and stay open when the save fails', function() {
            this.saveDeferred.reject({
                data: {
                    message: 'Name is required'
                }
            });

            this.save();

            expect(this.notificationService.error).toHaveBeenCalledWith('Name is required');
            expect(this.loadingModalService.close).toHaveBeenCalled();
            expect(this.stateTrackerService.goToPreviousState).not.toHaveBeenCalled();
        });

        it('should show the failure message when the server sends none', function() {
            this.saveDeferred.reject();

            this.save();

            expect(this.notificationService.error).toHaveBeenCalledWith('adminCommodityTypeEdit.save.failure');
        });
    });
});
