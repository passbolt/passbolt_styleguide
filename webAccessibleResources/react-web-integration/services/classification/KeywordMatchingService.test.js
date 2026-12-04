/**
 * Passbolt ~ Open source password manager for teams
 * Copyright (c) Passbolt SA (https://www.passbolt.com)
 *
 * Licensed under GNU Affero General Public License version 3 of the or any later version.
 * For full copyright and license information, please see the LICENSE.txt
 * Redistributions of files must retain the above copyright notice.
 *
 * @copyright     Copyright (c) Passbolt SA (https://www.passbolt.com)
 * @license       https://opensource.org/licenses/AGPL-3.0 AGPL License
 * @link          https://www.passbolt.com Passbolt(tm)
 * @since         5.15.0
 */

import KeywordMatchingService from "./KeywordMatchingService";
import TextNormalizer from "../../lib/InForm/TextNormalizer";
import { FieldRole } from "./Taxonomy";
import { Keywords } from "./KeywordsDictionary";

describe("KeywordMatchingService", () => {
  describe("KeywordMatchingService::matchesAny", () => {
    it("should match a keyword as a substring of the concatenated form for recall", () => {
      expect.assertions(1);

      const normalized = TextNormalizer.normalizeForMatch("confirmPassword");

      expect(KeywordMatchingService.matchesAny(normalized, ["password"])).toBe(true);
    });

    it("should match all-attached attributes written without separators", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.matchesAny("confirmpassword", ["password"])).toBe(true);
    });

    it("should require an exact segment for SHORT_AMBIGUOUS tokens (precision)", () => {
      expect.assertions(1);

      const normalized = TextNormalizer.normalizeForMatch("newsletter");

      expect(KeywordMatchingService.matchesAny(normalized, ["new"])).toBe(false);
    });

    it("should match a SHORT_AMBIGUOUS token when it stands as its own segment", () => {
      expect.assertions(1);

      const normalized = TextNormalizer.normalizeForMatch("newPassword");

      expect(KeywordMatchingService.matchesAny(normalized, ["new"])).toBe(true);
    });

    it("should return true as soon as one keyword in the set matches", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.matchesAny("username", ["password", "name"])).toBe(true);
    });

    it("should return false when no keyword matches", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.matchesAny("firstname", ["password", "email"])).toBe(false);
    });

    it("should match the digit-glued token 2fa even when normalization splits 2FA into 2 fa", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch("2FA"), ["2fa"])).toBe(true);
      expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch("Field2FA"), ["2fa"])).toBe(true);
    });

    it("should match each text of an array on its own, never across two texts", () => {
      expect.assertions(3);

      const texts = ["fattura acconto 10902", "fattura 10902"].map((text) => TextNormalizer.normalizeForMatch(text));

      expect(KeywordMatchingService.matchesAny(texts, ["2fa"])).toBe(false);
      expect(KeywordMatchingService.matchesAny(["user", "password"], ["userpassword"])).toBe(false);
      expect(KeywordMatchingService.matchesAny(["first", "user name"], ["username"])).toBe(true);
    });

    it("should return false for an empty array or an array of empty texts", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.matchesAny([], ["password"])).toBe(false);
      expect(KeywordMatchingService.matchesAny(["", null], ["password"])).toBe(false);
    });

    it.each(["fattura_10902", "10902fattura", "voce_2_fattura", "x2fat", "12FA"])(
      "should not match the bounded token 2fa in %j (preceded by a digit or not ending a segment)",
      (raw) => {
        expect.assertions(1);

        expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch(raw), ["2fa"])).toBe(false);
      },
    );

    it.each(["2fa", "2FA", "2fa_code", "2faCode", "user2fa", "my-2fa", "Code 2FA"])(
      "should match the bounded token 2fa in %j",
      (raw) => {
        expect.assertions(1);

        expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch(raw), ["2fa"])).toBe(true);
      },
    );

    it("should not match a SHORT_AMBIGUOUS token buried inside a larger segment", () => {
      expect.assertions(1);

      const normalized = TextNormalizer.normalizeForMatch("notpassword");

      expect(KeywordMatchingService.matchesAny(normalized, ["otp"])).toBe(false);
    });

    it("should return false on empty/null input without throwing", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.matchesAny("", ["password"])).toBe(false);
      expect(KeywordMatchingService.matchesAny(null, ["password"])).toBe(false);
    });

    it("should return false on whitespace-only input", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.matchesAny("   ", ["password"])).toBe(false);
      expect(KeywordMatchingService.matchesAny("   ", ["new"])).toBe(false);
    });

    it("should match precomposed CJK/Hangul keywords against decomposed input", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch("パスワード"), Keywords.PASSWORD)).toBe(
        true,
      );
      expect(KeywordMatchingService.matchesAny(TextNormalizer.normalizeForMatch("이메일"), Keywords.EMAIL)).toBe(true);
    });
  });

  describe("KeywordMatchingService::roleFromAutocomplete", () => {
    it("should map a single autocomplete token to its role", () => {
      expect.assertions(3);

      expect(KeywordMatchingService.roleFromAutocomplete("username")).toBe(FieldRole.USERNAME);
      expect(KeywordMatchingService.roleFromAutocomplete("current-password")).toBe(FieldRole.CURRENT_PASSWORD);
      expect(KeywordMatchingService.roleFromAutocomplete("one-time-code")).toBe(FieldRole.TOTP);
    });

    it("should prefer the rightmost token when several map to a role", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.roleFromAutocomplete("username current-password")).toBe(FieldRole.CURRENT_PASSWORD);
      expect(KeywordMatchingService.roleFromAutocomplete("current-password username")).toBe(FieldRole.USERNAME);
    });

    it("should skip unmapped grouping tokens and return the only mapped role", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.roleFromAutocomplete("section-blue shipping email")).toBe(FieldRole.EMAIL);
    });

    it("should return null for tokens that only exist on Object.prototype", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.roleFromAutocomplete("constructor")).toBeNull();
      expect(KeywordMatchingService.roleFromAutocomplete("hasOwnProperty")).toBeNull();
    });

    it("should be case-insensitive on tokens", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.roleFromAutocomplete("New-Password")).toBe(FieldRole.NEW_PASSWORD);
    });

    it("should treat off/on as carrying no role signal", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.roleFromAutocomplete("off")).toBeNull();
      expect(KeywordMatchingService.roleFromAutocomplete("on")).toBeNull();
    });

    it("should return null when no token maps to a role", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.roleFromAutocomplete("name")).toBeNull();
    });

    it("should give no role to the webauthn token alone and keep the role of the token it sits with", () => {
      expect.assertions(2);

      expect(KeywordMatchingService.roleFromAutocomplete("webauthn")).toBeNull();
      expect(KeywordMatchingService.roleFromAutocomplete("current-password webauthn")).toBe(FieldRole.CURRENT_PASSWORD);
    });

    it("should map the non-spec but widespread 'password' token to the generic PASSWORD role", () => {
      expect.assertions(1);

      expect(KeywordMatchingService.roleFromAutocomplete("password")).toBe(FieldRole.PASSWORD);
    });

    it("should return null on empty/null/undefined input without throwing", () => {
      expect.assertions(3);

      expect(KeywordMatchingService.roleFromAutocomplete("")).toBeNull();
      expect(KeywordMatchingService.roleFromAutocomplete(null)).toBeNull();
      expect(KeywordMatchingService.roleFromAutocomplete(undefined)).toBeNull();
    });
  });
});
