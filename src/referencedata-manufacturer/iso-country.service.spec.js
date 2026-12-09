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

describe('isoCountryService', function() {

    beforeEach(function() {
        module('referencedata-manufacturer');

        inject(function($injector) {
            this.isoCountryService = $injector.get('isoCountryService');
            this.messageService = $injector.get('messageService');
            this.ISO_COUNTRY_CODES = $injector.get('ISO_COUNTRY_CODES');
            this.UNKNOWN_COUNTRY_CODE = $injector.get('UNKNOWN_COUNTRY_CODE');
        });

        this.locale = 'en';
        var test = this;
        spyOn(this.messageService, 'getCurrentLocale').andCallFake(function() {
            return test.locale;
        });
        spyOn(this.messageService, 'get').andCallFake(function(key) {
            return key === 'referencedataManufacturer.countryUnknown' ? 'Country unknown, please update' : key;
        });

        this.originalDisplayNames = Intl.DisplayNames;
        Intl.DisplayNames = FakeDisplayNames;
    });

    var NAMES = {
        en: {
            DE: 'Germany',
            FR: 'France',
            PL: 'Poland'
        },
        fr: {
            DE: 'Allemagne'
        },
        'pt-BR': {
            DE: 'Alemanha'
        },
        nl: {
            AN: 'Curaçao',
            CW: 'Curaçao',
            DE: 'Duitsland'
        }
    };

    function FakeDisplayNames(locales, options) {
        if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(locales[0])) {
            throw new RangeError('Incorrect locale information provided');
        }
        if (options.type !== 'region') {
            throw new TypeError('Unexpected type ' + options.type);
        }
        this.names = NAMES[locales[0]] || {};
    }

    FakeDisplayNames.prototype.of = function(code) {
        return this.names[code] || code;
    };

    afterEach(function() {
        if (this.originalDisplayNames) {
            Intl.DisplayNames = this.originalDisplayNames;
        } else {
            delete Intl.DisplayNames;
        }
    });

    describe('ISO_COUNTRY_CODES', function() {

        it('should list the 250 codes the referencedata service accepts', function() {
            expect(this.ISO_COUNTRY_CODES.length).toBe(250);
            expect(this.ISO_COUNTRY_CODES[0]).toEqual('AD');
            expect(this.ISO_COUNTRY_CODES[249]).toEqual('ZW');
            expect(this.ISO_COUNTRY_CODES).toContain('AN');
        });

        it('should not offer the unknown country', function() {
            expect(this.UNKNOWN_COUNTRY_CODE).toEqual('ZZ');
            expect(this.ISO_COUNTRY_CODES).not.toContain('ZZ');
        });
    });

    describe('getName', function() {

        it('should name the country in the current locale', function() {
            expect(this.isoCountryService.getName('FR')).toEqual('France');

            this.locale = 'fr';

            expect(this.isoCountryService.getName('DE')).toEqual('Allemagne');
        });

        it('should name the unknown country with a message', function() {
            expect(this.isoCountryService.getName('ZZ')).toEqual('Country unknown, please update');
        });

        it('should fall back to the code when the browser cannot name regions', function() {
            Intl.DisplayNames = undefined;

            expect(this.isoCountryService.getName('FR')).toEqual('FR');
        });

        it('should accept a locale with an underscore', function() {
            this.locale = 'pt_BR';

            expect(this.isoCountryService.getName('DE')).toEqual('Alemanha');
        });

        it('should fall back to the code when the browser has no name for it', function() {
            expect(this.isoCountryService.getName('AN')).toEqual('AN');
        });

        it('should fall back to the code when there is no usable locale', function() {
            this.locale = null;

            expect(this.isoCountryService.getName('FR')).toEqual('FR');

            this.locale = 'not a locale';

            expect(this.isoCountryService.getName('FR')).toEqual('FR');
        });
    });

    describe('getCountries', function() {

        it('should list every code with its name, sorted by name', function() {
            var countries = this.isoCountryService.getCountries();

            expect(countries.length).toBe(250);
            expect(countries).toContain({
                code: 'FR',
                name: 'France'
            });
            var names = countries.map(function(country) {
                return country.name;
            });

            expect(names).toEqual(names.slice().sort(function(left, right) {
                return left.localeCompare(right);
            }));
        });

        it('should add the code to names that several codes share', function() {
            this.locale = 'nl';

            var countries = this.isoCountryService.getCountries();

            expect(countries).toContain({
                code: 'AN',
                name: 'Curaçao (AN)'
            });

            expect(countries).toContain({
                code: 'CW',
                name: 'Curaçao (CW)'
            });

            expect(countries).toContain({
                code: 'DE',
                name: 'Duitsland'
            });
        });

        it('should list the codes when the browser cannot name regions', function() {
            Intl.DisplayNames = undefined;

            var countries = this.isoCountryService.getCountries();

            expect(countries.length).toBe(250);
            expect(countries[0]).toEqual({
                code: 'AD',
                name: 'AD'
            });
        });
    });
});
