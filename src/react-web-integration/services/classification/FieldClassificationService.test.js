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

import FieldClassificationService from "./FieldClassificationService";
import { FieldRole, Tier } from "./Taxonomy";
import { defaultField } from "./FieldClassificationService.test.data";

describe("FieldClassificationService", () => {
  describe("FieldClassificationService::classify", () => {
    describe("hard-exclude", () => {
      it.each([["checkbox"], ["submit"], ["radio"], ["hidden"]])(
        "should hard-exclude an INPUT of non-credential type %j to OTHER at tier NONE",
        (type) => {
          expect.assertions(2);

          const decision = FieldClassificationService.classify(defaultField({ type }));

          expect(decision.role).toBe(FieldRole.OTHER);
          expect(decision.tier).toBe(Tier.NONE);
        },
      );

      it("should not hard-exclude a plausible-but-unusual type (number) and let the ladder resolve it", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ type: "number", name: "login" }));

        expect(decision).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should not hard-exclude a non-INPUT tag by the input-type rule", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({ tagName: "SELECT", type: "", name: "username" }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it.each(["button", "checkbox", "combobox", "spinbutton", "radio", "slider"])(
        "should hard-exclude an INPUT with non-credential role %j to OTHER at tier NONE",
        (role) => {
          expect.assertions(1);

          const decision = FieldClassificationService.classify(defaultField({ role, name: "username" }));

          expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
        },
      );

      it("should not hard-exclude an INPUT with a credential-neutral role (textbox) and let the ladder resolve it", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ role: "textbox", name: "username" }));

        expect(decision).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should not hard-exclude an INPUT without a role and let the ladder resolve it", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "username" }));

        expect(decision).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should not hard-exclude a non-INPUT tag by the input-role rule", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({ tagName: "SELECT", type: "", role: "combobox", name: "username" }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });
    });

    describe("recovery veto", () => {
      it("should veto a field whose name is a recovery keyword to OTHER at tier ATTRIBUTE_KEYWORD", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "backup" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should veto a field whose label is a recovery keyword to OTHER at tier ATTRIBUTE_KEYWORD", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ labelText: "recovery code" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should let a recovery keyword veto before the TOTP step even when an OTP signal is present", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ dataFormType: "otp", name: "backup" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.ATTRIBUTE_KEYWORD });
      });
    });

    describe("totp", () => {
      it("should classify a SAWF-declared otp field as TOTP at tier SAWF", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ dataFormType: "otp" }));

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.SAWF });
      });

      it("should classify an autocomplete one-time-code field as TOTP at tier AUTOCOMPLETE", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ autoComplete: "one-time-code" }));

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.AUTOCOMPLETE });
      });

      it("should classify a field whose name is a TOTP keyword as TOTP at tier ATTRIBUTE_KEYWORD", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "authenticator" }));

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it.each([
        { name: "fattura_acconto_10902", id: "fattura_10902" },
        { name: "voce_2_fattura" },
        { name: "10902fattura" },
        { id: "importo_12", placeholder: "fa riferimento alla fattura" },
      ])("should not classify %j as TOTP when 2fa only appears across a boundary", (attributes) => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField(attributes));

        expect(decision.role).not.toBe(FieldRole.TOTP);
      });

      it.each([
        { name: "2fa" },
        { name: "2FA" },
        { id: "Field2FA" },
        { name: "2fa_code" },
        { name: "2faCode" },
        { name: "2facode" },
        { name: "user2fa" },
        { labelText: "2FA code" },
        { name: "twofa" },
        { name: "otpcode" },
        { name: "mfa_token" },
        { name: "one_time_code" },
        { name: "twoFactorCode" },
      ])("should still classify %j as TOTP at tier ATTRIBUTE_KEYWORD", (attributes) => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField(attributes));

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify a field whose label is a TOTP keyword as TOTP at tier ATTRIBUTE_KEYWORD", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ labelText: "verificationcode" }));

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify an ambiguous 'code' label corroborated by a plausible maxLength as TOTP", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({
            labelText: "Saisissez votre code de double authentification :",
            name: "codeDA",
            maxLength: 6,
          }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify an ambiguous 'code' label corroborated by a numeric inputMode as TOTP", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({ labelText: "Enter your code", inputMode: "numeric" }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify an ambiguous 'code' label corroborated by a digit-constrained pattern as TOTP", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({ labelText: "Enter your code", pattern: "[0-9]{6}" }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.TOTP, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should NOT classify an ambiguous 'code' token without any structural corroboration", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ labelText: "Enter your code" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify an ambiguous 'code' token when maxLength is outside the OTP range", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({ labelText: "Enter your code", maxLength: 20 }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should let a recovery keyword veto an ambiguous 'code' token even with a plausible maxLength", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ labelText: "backup code", maxLength: 6 }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.ATTRIBUTE_KEYWORD });
      });
    });

    describe("Tier 1 — SAWF (declaredBySawf)", () => {
      it("should classify a data-form-type username as USERNAME at the SAWF tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ dataFormType: "username" }))).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.SAWF,
        });
      });

      it("should demote a data-form-type secondary email to OTHER but keep the SAWF tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ dataFormType: "email,secondary" }))).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.SAWF,
        });
      });

      it("should decide an out-of-taxon data-form-type as OTHER at SAWF without falling through to a keyword", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ dataFormType: "search", name: "username" })),
        ).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.SAWF });
      });

      it("should classify a data-form-type password,new as NEW_PASSWORD at the SAWF tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ dataFormType: "password,new" }))).toStrictEqual({
          role: FieldRole.NEW_PASSWORD,
          tier: Tier.SAWF,
        });
      });
    });

    describe("Tier 2 — autocomplete (declaredByAutocomplete)", () => {
      it("should classify an autocomplete username as USERNAME at the AUTOCOMPLETE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ autoComplete: "username" }))).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.AUTOCOMPLETE,
        });
      });

      it("should classify an autocomplete current-password as CURRENT_PASSWORD at the AUTOCOMPLETE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ autoComplete: "current-password" }))).toStrictEqual({
          role: FieldRole.CURRENT_PASSWORD,
          tier: Tier.AUTOCOMPLETE,
        });
      });

      it("should not decide on autocomplete off and fall through to OTHER at the NONE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ autoComplete: "off" }))).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.NONE,
        });
      });

      it("should not stop on an unmapped autocomplete type and fall through the cascade", () => {
        expect.assertions(1);

        // A valid-but-unmapped token (`tel`) is not one we handle: it must not decide here. With no other
        // signal the field falls through to OTHER at the NONE tier (rather than OTHER at AUTOCOMPLETE).
        expect(FieldClassificationService.classify(defaultField({ autoComplete: "tel" }))).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.NONE,
        });
      });

      it("should classify the non-spec 'password' autocomplete token as PASSWORD at the AUTOCOMPLETE tier", () => {
        expect.assertions(1);

        // `autocomplete="password"` is invalid per WHATWG (current-/new-password are the valid ones) but
        // widespread; it must not stop the cascade at OTHER — it resolves to the generic PASSWORD role.
        expect(
          FieldClassificationService.classify(defaultField({ type: "password", autoComplete: "password" })),
        ).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.AUTOCOMPLETE,
        });
      });

      it("should not let an invalid autocomplete token block the cascade, falling through to the input type", () => {
        expect.assertions(1);

        // An unknown/typo token is not an authoritative declaration: it must be ignored so a type=password
        // field is still classified PASSWORD at the INPUT_TYPE tier instead of being locked to OTHER.
        expect(
          FieldClassificationService.classify(defaultField({ type: "password", autoComplete: "pwd" })),
        ).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.INPUT_TYPE,
        });
      });
    });

    describe("Tier 3 — input type", () => {
      it("should classify a type=password field as PASSWORD at the INPUT_TYPE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ type: "password" }))).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.INPUT_TYPE,
        });
      });

      it("should classify a type=email field as EMAIL at the INPUT_TYPE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ type: "email" }))).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.INPUT_TYPE,
        });
      });
    });

    describe("webauthn autocomplete (declaredByWebauthn)", () => {
      it("should classify a text field with the lone webauthn token as USERNAME at the ATTRIBUTE_KEYWORD tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ autoComplete: "webauthn" }))).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should let the ignore veto win over the lone webauthn token", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ name: "search", autoComplete: "webauthn" })),
        ).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should let a label name the role of a field carrying the lone webauthn token", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ labelText: "Email", autoComplete: "webauthn" })),
        ).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.EXPLICIT_LABEL,
        });
      });

      it("should keep a type=password field with the lone webauthn token as PASSWORD", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ type: "password", autoComplete: "webauthn" })),
        ).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.INPUT_TYPE,
        });
      });

      it("should keep the role declared by the token the webauthn token sits with", () => {
        expect.assertions(2);

        expect(FieldClassificationService.classify(defaultField({ autoComplete: "email webauthn" }))).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.AUTOCOMPLETE,
        });
        expect(
          FieldClassificationService.classify(
            defaultField({ type: "password", autoComplete: "current-password webauthn" }),
          ),
        ).toStrictEqual({
          role: FieldRole.CURRENT_PASSWORD,
          tier: Tier.AUTOCOMPLETE,
        });
      });
    });

    describe("ignore veto (non-credential utilities)", () => {
      it("should veto a search-typed field carrying an identifier token to OTHER", () => {
        expect.assertions(1);

        // A site-search box whose name only looks username-ish (e.g. `user_search`) must not become a
        // username: 'search' is a FIELD_IGNORE token and vetoes the field before the keyword tiers.
        expect(
          FieldClassificationService.classify(defaultField({ type: "search", name: "user_search" })),
        ).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should veto a field labelled 'Search' to OTHER", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ labelText: "Search" }))).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should let a natively typed email field win over a search-tainted name", () => {
        expect.assertions(1);

        // The veto runs AFTER the native-type tier: a real type=email field is decided before the veto,
        // even when its metadata carries a FIELD_IGNORE token.
        expect(
          FieldClassificationService.classify(defaultField({ type: "email", name: "email_search" })),
        ).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.INPUT_TYPE,
        });
      });

      it("should let an autocomplete-declared username win over a search-tainted name", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ autoComplete: "username", name: "search" })),
        ).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.AUTOCOMPLETE,
        });
      });

      it("should NOT veto a type=search field labelled 'Email' (WorldFirst anti-autofill shape)", () => {
        expect.assertions(1);

        // Financial portals set type=search on the username field to defeat native autofill, but label
        // it 'Email'. class (`...search-input`) is not a matched signal, so no FIELD_IGNORE token reaches
        // the veto and the field classifies as EMAIL.
        expect(FieldClassificationService.classify(defaultField({ type: "search", labelText: "Email" }))).toStrictEqual(
          {
            role: FieldRole.EMAIL,
            tier: Tier.EXPLICIT_LABEL,
          },
        );
      });
    });

    describe("Tier 4 — explicit label / aria (strong text)", () => {
      it("should classify a field labelled 'Email address' as EMAIL at the EXPLICIT_LABEL tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ labelText: "Email address" }))).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.EXPLICIT_LABEL,
        });
      });

      it("should classify a text field with an email-shaped placeholder as EMAIL at the EXPLICIT_LABEL tier", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ type: "text", placeholder: "you@example.com" })),
        ).toStrictEqual({ role: FieldRole.EMAIL, tier: Tier.EXPLICIT_LABEL });
      });

      it("should classify a field labelled 'Password' as PASSWORD at the EXPLICIT_LABEL tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ labelText: "Password" }))).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.EXPLICIT_LABEL,
        });
      });

      it("should not classify a field labelled 'Forgot password' as PASSWORD (vetoed to OTHER)", () => {
        expect.assertions(1);

        // 'forgot' is a FIELD_IGNORE token, so the ignore veto (which runs before this tier) owns the
        // OTHER decision — it never reaches the explicit-label PASSWORD_EXCLUDE fallthrough.
        expect(FieldClassificationService.classify(defaultField({ labelText: "Forgot password" }))).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should classify a field labelled 'Username' as USERNAME at the EXPLICIT_LABEL tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ labelText: "Username" }))).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.EXPLICIT_LABEL,
        });
      });

      it("should classify a field as USERNAME when the label names both a login and a password", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(
            defaultField({ labelText: "Please enter your login and password.", name: "user" }),
          ),
        ).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify a field as EMAIL when the label names both an email and a password and name is email", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(
            defaultField({ labelText: "Please enter your email and password", name: "email" }),
          ),
        ).toStrictEqual({ role: FieldRole.EMAIL, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify a field as PASSWORD when the label names both an email and a password and name is pwd", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(
            defaultField({ type: "text", labelText: "Please enter your email and password", name: "pwd" }),
          ),
        ).toStrictEqual({ role: FieldRole.PASSWORD, tier: Tier.ATTRIBUTE_KEYWORD });
      });

      it("should classify a field as PASSWORD when the label is 'Account password'", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(
            defaultField({ type: "text", labelText: "Account password", name: "pwd" }),
          ),
        ).toStrictEqual({ role: FieldRole.PASSWORD, tier: Tier.ATTRIBUTE_KEYWORD });
      });
    });

    describe("Tier 5 — name / id / placeholder keyword (weak text)", () => {
      it("should classify a field with name 'email' as EMAIL at the ATTRIBUTE_KEYWORD tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ name: "email" }))).toStrictEqual({
          role: FieldRole.EMAIL,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should classify a type=text field with name 'password' as PASSWORD at the ATTRIBUTE_KEYWORD tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ type: "text", name: "password" }))).toStrictEqual({
          role: FieldRole.PASSWORD,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should classify a field with name 'username' as USERNAME at the ATTRIBUTE_KEYWORD tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField({ name: "username" }))).toStrictEqual({
          role: FieldRole.USERNAME,
          tier: Tier.ATTRIBUTE_KEYWORD,
        });
      });

      it("should NOT classify a field with name 'user_firstname' as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "user_firstname" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'user_first_name' as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "user_first_name" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'email_firstname' as EMAIL (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "email_firstname" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'user_lastname' as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "user_lastname" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'user_last_name' as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "user_last_name" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'email_lastname' as EMAIL (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "email_lastname" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify an account number lookup field as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(
          defaultField({
            name: "originatorAlias-inputEl",
            id: "originatorAlias-inputEl",
            placeholder: "Originator Alias, Account number, Name",
          }),
        );

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });

      it("should NOT classify a field with name 'account_no' as USERNAME (IDENTIFIER_EXCLUDE veto)", () => {
        expect.assertions(1);

        const decision = FieldClassificationService.classify(defaultField({ name: "account_no" }));

        expect(decision).toStrictEqual({ role: FieldRole.OTHER, tier: Tier.NONE });
      });
    });

    describe("fallback", () => {
      it("should classify a plain text field carrying no signal as OTHER at the NONE tier", () => {
        expect.assertions(1);

        expect(FieldClassificationService.classify(defaultField())).toStrictEqual({
          role: FieldRole.OTHER,
          tier: Tier.NONE,
        });
      });
    });

    describe("precedence", () => {
      it("should let SAWF beat autocomplete when both declare a role", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(
            defaultField({ dataFormType: "username", autoComplete: "current-password" }),
          ),
        ).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.SAWF });
      });

      it("should let the input type win over a conflicting label", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ type: "password", labelText: "Email" })),
        ).toStrictEqual({ role: FieldRole.PASSWORD, tier: Tier.INPUT_TYPE });
      });

      it("should let a strong identifier label win over a weak email attribute", () => {
        expect.assertions(1);

        expect(
          FieldClassificationService.classify(defaultField({ labelText: "Username", name: "email" })),
        ).toStrictEqual({ role: FieldRole.USERNAME, tier: Tier.EXPLICIT_LABEL });
      });
    });
  });
});
