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

(function() {

    'use strict';

    /**
     * @ngdoc controller
     * @name admin-commodity-type-edit.controller:CommodityTypeEditController
     *
     * @description
     * Adds a commodity type, or edits the one resolved by the state.
     */
    angular
        .module('admin-commodity-type-edit')
        .controller('CommodityTypeEditController', CommodityTypeEditController);

    CommodityTypeEditController.$inject = [
        'confirmService', 'loadingModalService', 'notificationService', 'stateTrackerService',
        'CommodityTypeResource', 'commodityType', 'allCommodityTypes', 'hasTradeItems'
    ];

    function CommodityTypeEditController(confirmService, loadingModalService, notificationService,
                                         stateTrackerService, CommodityTypeResource, commodityType,
                                         allCommodityTypes, hasTradeItems) {
        var vm = this;

        vm.$onInit = onInit;
        vm.save = save;
        vm.goToPreviousState = stateTrackerService.goToPreviousState;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name commodityType
         * @type {Object}
         *
         * @description
         * The commodity type being added or edited.
         */
        vm.commodityType = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name originalName
         * @type {String}
         *
         * @description
         * The stored name, shown in the title while the name is being edited.
         */
        vm.originalName = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name parentId
         * @type {String}
         *
         * @description
         * The ID of the selected parent, if any.
         */
        vm.parentId = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name parents
         * @type {Array}
         *
         * @description
         * The commodity types offered as the parent: all except the edited one and its descendants.
         */
        vm.parents = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name editMode
         * @type {Boolean}
         *
         * @description
         * True when editing a stored commodity type, false when adding one.
         */
        vm.editMode = undefined;

        /**
         * @ngdoc property
         * @propertyOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name classificationLocked
         * @type {Boolean}
         *
         * @description
         * True when products use the commodity type. They refer to it by its classification, which the server
         * doesn't update on them, so changing it would unlink them.
         */
        vm.classificationLocked = undefined;

        function onInit() {
            vm.editMode = !!commodityType;
            vm.commodityType = commodityType ? angular.copy(commodityType) : {};
            vm.originalName = vm.commodityType.name;
            vm.parentId = vm.commodityType.parent ? vm.commodityType.parent.id : undefined;
            vm.classificationLocked = hasTradeItems;
            vm.parents = allCommodityTypes.filter(canBeParent);
        }

        /**
         * @ngdoc method
         * @methodOf admin-commodity-type-edit.controller:CommodityTypeEditController
         * @name save
         *
         * @description
         * Asks for confirmation, then creates or updates the commodity type. On failure, shows the server's message
         * and keeps the modal open. A classification already in use is reported without asking the server.
         */
        function save() {
            var messagePrefix = vm.editMode ? 'adminCommodityTypeEdit.save' : 'adminCommodityTypeEdit.create';

            if (isClassificationDuplicated()) {
                notificationService.error('adminCommodityTypeEdit.classificationDuplicated');
                return;
            }

            confirmService.confirm(messagePrefix + '.question', messagePrefix)
                .then(function() {
                    loadingModalService.open();

                    return getSavePromise(toRequestBody())
                        .then(function() {
                            loadingModalService.close();
                            notificationService.success(messagePrefix + '.success');
                            stateTrackerService.goToPreviousState();
                        })
                        .catch(function(response) {
                            loadingModalService.close();
                            notificationService.error(response && response.data && response.data.message ?
                                response.data.message : messagePrefix + '.failure');
                        });
                });
        }

        function getSavePromise(body) {
            var resource = new CommodityTypeResource();
            return vm.editMode ? resource.update(body) : resource.create(body);
        }

        function toRequestBody() {
            return {
                id: vm.commodityType.id,
                name: vm.commodityType.name,
                classificationSystem: vm.commodityType.classificationSystem,
                classificationId: vm.commodityType.classificationId,
                parent: vm.parentId ? {
                    id: vm.parentId
                } : null
            };
        }

        // Each commodity type comes with its whole chain of parents.
        function canBeParent(candidate) {
            var ancestor = candidate;
            while (vm.editMode && ancestor) {
                if (ancestor.id === commodityType.id) {
                    return false;
                }
                ancestor = ancestor.parent;
            }
            return true;
        }

        function isClassificationDuplicated() {
            return allCommodityTypes.some(function(other) {
                return other.id !== vm.commodityType.id
                    && other.classificationSystem === vm.commodityType.classificationSystem
                    && other.classificationId === vm.commodityType.classificationId;
            });
        }
    }
})();
