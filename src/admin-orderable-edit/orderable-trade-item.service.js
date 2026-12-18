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
     * @ngdoc service
     * @name admin-orderable-edit.orderableTradeItemService
     *
     * @description
     * Reads and saves the trade item behind a product: its manufacturer and its generic product
     * (commodity type), as the product edit form shows them. Also finds the generic products of commodity types:
     * a generic product is the one linked to the commodity type itself, the brand products are grouped under it.
     */
    angular
        .module('admin-orderable-edit')
        .service('orderableTradeItemService', service);

    service.$inject = ['$q', 'tradeItemService', 'TradeItemResource', 'OrderableResource'];

    function service($q, tradeItemService, TradeItemResource, OrderableResource) {

        this.isGenericProduct = isGenericProduct;
        this.getTradeItem = getTradeItem;
        this.getManufacturerOptions = getManufacturerOptions;
        this.getCurrentCommodityType = getCurrentCommodityType;
        this.saveTradeItem = saveTradeItem;
        this.getGenericProducts = getGenericProducts;
        this.getGenericCommodityTypeOptions = getGenericCommodityTypeOptions;
        this.getBrandCommodityTypeOptions = getBrandCommodityTypeOptions;
        this.isDispensingUnitDifferent = isDispensingUnitDifferent;

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getGenericProducts
         *
         * @description
         * Finds the generic product of each of the given commodity types. The result is filtered here as well,
         * because the cached orderable resource answers a not-modified response with every cached product.
         *
         * @param  {Array}   commodityTypes the commodity types
         * @return {Promise}                a map of commodity type id to its generic product; a commodity type
         *                                  without one is not in it
         */
        function getGenericProducts(commodityTypes) {
            var ids = _.pluck(commodityTypes, 'id');
            if (!ids.length) {
                return $q.resolve({});
            }

            return new OrderableResource()
                .query({
                    commodityTypeId: ids
                })
                .then(function(page) {
                    return (page.content || []).reduce(function(genericProducts, orderable) {
                        var commodityTypeId = orderable.identifiers ? orderable.identifiers.commodityType : undefined,
                            current = genericProducts[commodityTypeId];

                        if (ids.indexOf(commodityTypeId) > -1 && (!current || isNewerVersion(orderable, current))) {
                            genericProducts[commodityTypeId] = orderable;
                        }
                        return genericProducts;
                    }, {});
                });
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getGenericCommodityTypeOptions
         *
         * @description
         * The commodity types a new generic product can be created for: those without a generic product yet,
         * sorted by name.
         *
         * @param  {Array}  commodityTypes  all commodity types
         * @param  {Object} genericProducts the generic products by commodity type id
         * @return {Array}                  the options
         */
        function getGenericCommodityTypeOptions(commodityTypes, genericProducts) {
            return sortByName(commodityTypes.filter(function(commodityType) {
                return !genericProducts[commodityType.id];
            }));
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getBrandCommodityTypeOptions
         *
         * @description
         * The generic products a brand product can be put under: the commodity types that have a generic
         * product, plus the current one even without it, sorted by name. A brand product under a commodity type
         * without a generic product is not grouped anywhere in stock on hand.
         *
         * @param  {Array}  commodityTypes  all commodity types
         * @param  {Object} genericProducts the generic products by commodity type id
         * @param  {String} currentId       the id of the current commodity type, if any
         * @return {Array}                  the options
         */
        function getBrandCommodityTypeOptions(commodityTypes, genericProducts, currentId) {
            return sortByName(commodityTypes.filter(function(commodityType) {
                return genericProducts[commodityType.id] || commodityType.id === currentId;
            }));
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name isDispensingUnitDifferent
         *
         * @description
         * Whether two dispensing units differ, ignoring case as the server does. A brand product is grouped under
         * its generic product only when their dispensing units match. A missing unit never differs.
         *
         * @param  {String}  dispensingUnit      the one dispensing unit
         * @param  {String}  otherDispensingUnit the other dispensing unit
         * @return {Boolean}                     true when both are given and differ
         */
        function isDispensingUnitDifferent(dispensingUnit, otherDispensingUnit) {
            return !!dispensingUnit && !!otherDispensingUnit
                && dispensingUnit.toLowerCase() !== otherDispensingUnit.toLowerCase();
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name isGenericProduct
         *
         * @description
         * Whether the product is a generic product, one with a commodity type. Its manufacturer is set on
         * its brand products, not on it.
         *
         * @param  {Object}  orderable the product
         * @return {Boolean}           true for a generic product
         */
        function isGenericProduct(orderable) {
            return !!(orderable.identifiers && orderable.identifiers.commodityType);
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getTradeItem
         *
         * @description
         * Loads the trade item of a brand product.
         *
         * @param  {Object}  orderable the product
         * @return {Promise}           the trade item, or undefined for a generic product, a product without
         *                             one, or an id that finds none
         */
        function getTradeItem(orderable) {
            var tradeItemId = getTradeItemId(orderable);
            if (isGenericProduct(orderable) || !tradeItemId) {
                return $q.resolve(undefined);
            }
            return tradeItemService.getById(tradeItemId);
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getManufacturerOptions
         *
         * @description
         * The manufacturers a product can be given: the active ones, plus the current one even when it is
         * inactive, sorted by name.
         *
         * @param  {Array}  manufacturers all manufacturers
         * @param  {String} currentId     the id of the current manufacturer, if any
         * @return {Array}                the options
         */
        function getManufacturerOptions(manufacturers, currentId) {
            return _.sortBy(manufacturers.filter(function(manufacturer) {
                return manufacturer.active || manufacturer.id === currentId;
            }), function(manufacturer) {
                return manufacturer.name.toLowerCase();
            });
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name getCurrentCommodityType
         *
         * @description
         * The generic product a trade item belongs to: the first commodity type whose classification
         * system and id match one of the trade item's classifications.
         *
         * @param  {Object} tradeItem      the trade item, if any
         * @param  {Array}  commodityTypes all commodity types
         * @return {Object}                the commodity type, or undefined
         */
        function getCurrentCommodityType(tradeItem, commodityTypes) {
            var classifications = (tradeItem && tradeItem.classifications) || [];
            return _.find(commodityTypes, function(commodityType) {
                return classifications.some(function(classification) {
                    return classification.classificationSystem === commodityType.classificationSystem
                        && classification.classificationId === commodityType.classificationId;
                });
            });
        }

        /**
         * @ngdoc method
         * @methodOf admin-orderable-edit.orderableTradeItemService
         * @name saveTradeItem
         *
         * @description
         * Saves the selected manufacturer and generic product on the product's trade item, before the
         * product itself is saved. The server replaces the whole trade item, so it is loaded again, and
         * only a select the user changed is written over it; the other keeps its reloaded value. Both are
         * written to a new trade item: a product without one gets it when anything is selected, and its id
         * is put on the product. Nothing is sent for a generic product, without the right to edit, or when
         * neither select changed since the form loaded or since the last trade item save.
         *
         * @param  {Object}  orderable the product; identifiers.tradeItem is set on it when a trade item
         *                             is created
         * @param  {Object}  selection the selected manufacturerId and commodityTypeId, either undefined
         * @param  {Object}  context   tradeItem (as the form loaded it), commodityTypes and canEdit; pass
         *                             the same object to every save of the form, which keeps on it what
         *                             the selects held at the last trade item save
         * @return {Promise}           the product; rejects if the trade item cannot be saved
         */
        function saveTradeItem(orderable, selection, context) {
            if (isGenericProduct(orderable) || !context.canEdit) {
                return $q.resolve(orderable);
            }

            var tradeItemId = getTradeItemId(orderable),
                baseline = getBaseline(context);
            if (tradeItemId && baseline && baseline.id === tradeItemId && isUnchanged(baseline, selection)) {
                return $q.resolve(orderable);
            }

            var loading = tradeItemId ? tradeItemService.getById(tradeItemId) : $q.resolve(undefined);
            return loading.then(function(tradeItem) {
                if (tradeItem) {
                    var matching = baseline && baseline.id === tradeItem.id ? baseline : undefined;
                    return save(apply(tradeItem, selection, context.commodityTypes, matching), orderable, selection,
                        context);
                }
                if (selection.manufacturerId || selection.commodityTypeId) {
                    return save(apply({
                        classifications: []
                    }, selection, context.commodityTypes), orderable, selection, context);
                }
                return orderable;
            });
        }

        // The baseline is the selection, not the trade item: a select the user left alone still shows what
        // the form loaded even when the save kept a different value from the reload.
        function save(tradeItem, orderable, selection, context) {
            return new TradeItemResource()
                .update(tradeItem)
                .then(function(saved) {
                    context.baseline = {
                        id: saved.id,
                        manufacturerId: selection.manufacturerId || undefined,
                        commodityTypeId: selection.commodityTypeId || undefined
                    };
                    orderable.identifiers = angular.extend({}, orderable.identifiers, {
                        tradeItem: saved.id
                    });
                    return orderable;
                });
        }

        // Only a select changed against the baseline is written over the reloaded trade item, so a change
        // made meanwhile through another product sharing it is kept.
        function apply(tradeItem, selection, commodityTypes, baseline) {
            var result = angular.copy(tradeItem);

            if (baseline && (selection.manufacturerId || undefined) === baseline.manufacturerId) {
                result.manufacturer = toManufacturerReference(getManufacturerId(tradeItem));
            } else {
                result.manufacturer = toManufacturerReference(selection.manufacturerId);
            }

            if (!baseline || (selection.commodityTypeId || undefined) !== baseline.commodityTypeId) {
                result.classifications = applyCommodityType(tradeItem, selection.commodityTypeId, commodityTypes);
            }
            return result;
        }

        function toManufacturerReference(manufacturerId) {
            return manufacturerId ? {
                id: manufacturerId
            } : null;
        }

        function applyCommodityType(tradeItem, commodityTypeId, commodityTypes) {
            var current = getCurrentCommodityType(tradeItem, commodityTypes),
                chosen = _.findWhere(commodityTypes, {
                    id: commodityTypeId
                }),
                classifications = angular.copy(tradeItem.classifications) || [],
                existing;

            if (current && (!chosen || chosen.classificationSystem !== current.classificationSystem)) {
                classifications = classifications.filter(function(classification) {
                    return classification.classificationSystem !== current.classificationSystem;
                });
            }
            if (chosen) {
                existing = _.findWhere(classifications, {
                    classificationSystem: chosen.classificationSystem
                });
                if (existing) {
                    existing.classificationId = chosen.classificationId;
                } else {
                    classifications.push({
                        classificationSystem: chosen.classificationSystem,
                        classificationId: chosen.classificationId
                    });
                }
            }
            return classifications;
        }

        function getBaseline(context) {
            if (!context.baseline && context.tradeItem) {
                context.baseline = {
                    id: context.tradeItem.id,
                    manufacturerId: getManufacturerId(context.tradeItem),
                    commodityTypeId: getCommodityTypeId(context.tradeItem, context.commodityTypes)
                };
            }
            return context.baseline;
        }

        function isUnchanged(baseline, selection) {
            return (selection.manufacturerId || undefined) === baseline.manufacturerId
                && (selection.commodityTypeId || undefined) === baseline.commodityTypeId;
        }

        function getManufacturerId(tradeItem) {
            return tradeItem.manufacturer ? tradeItem.manufacturer.id : undefined;
        }

        function getCommodityTypeId(tradeItem, commodityTypes) {
            var current = getCurrentCommodityType(tradeItem, commodityTypes);
            return current ? current.id : undefined;
        }

        function isNewerVersion(orderable, other) {
            return orderable.id === other.id && getVersionNumber(orderable) > getVersionNumber(other);
        }

        function getVersionNumber(orderable) {
            return orderable.meta ? Number(orderable.meta.versionNumber) : 0;
        }

        function sortByName(commodityTypes) {
            return _.sortBy(commodityTypes, function(commodityType) {
                return commodityType.name.toLowerCase();
            });
        }

        function getTradeItemId(orderable) {
            return orderable.identifiers ? orderable.identifiers.tradeItem : undefined;
        }
    }

})();
