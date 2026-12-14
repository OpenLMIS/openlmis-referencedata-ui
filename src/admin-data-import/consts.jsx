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


export const TYPE_OF_IMPORTS = [
    {
        value: "Product",
        name: "admin.dataImport.types.products",
        info: "admin.dataImport.types.products.info"
    },
    {
        value: "Manufacturer",
        name: "admin.dataImport.types.manufacturers",
        info: "admin.dataImport.types.manufacturers.info"
    },
    {
        value: "Facility",
        name: "admin.dataImport.types.facilities",
        info: "admin.dataImport.types.facilities.info"
    },
    {
        value: "GeographicZone",
        name: "admin.dataImport.types.population",
        info: "admin.dataImport.types.population.info"
    },
    {
        value: "User",
        name: "admin.dataImport.types.users",
        info: "admin.dataImport.types.users.info",
        additionalInfo: "admin.dataImport.types.users.additionalInfo"
    }
];

export const IMPORT_SUMMARY_HEADER_TRANSLATION_PREFIX = 'referenceData.import.column.header';