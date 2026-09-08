import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blankProfile,
  draftFor,
  fromRow,
  mailto,
  validEmail,
  validateProfile,
} from "../lib/profile.ts";

test("QR URI preserves plus addresses, unicode, newlines and reserved characters", () => {
  const input = {
    contact_email: "hello+events@example.com",
    email_subject: "Coffee & design? #2 ☕",
    email_message: "Hello!\n100% interested + curious.\n[Your name]",
  };
  const uri = mailto(input);
  const [recipient, query] = uri.slice(7).split("?");
  assert.equal(decodeURIComponent(recipient), input.contact_email);
  const params = new URLSearchParams(query);
  assert.equal(params.get("subject"), input.email_subject);
  assert.equal(params.get("body"), input.email_message);
  assert.equal([...params.keys()].length, 2);
});
test("empty database templates remain incomplete but get editable defaults", () => {
  const p = fromRow(
    {
      id: "id",
      username: "person",
      contact_email: null,
      email_subject: null,
      email_message: null,
      created_at: "now",
    },
    "person@example.com",
  );
  assert.equal(p.complete, false);
  assert.equal(p.contact_email, "");
  assert.equal(draftFor(p).contact_email, "person@example.com");
  assert.equal(draftFor(p).email_subject, blankProfile.email_subject);
});
test("profile completion requires a contact and both templates", () => {
  const row = {
    id: "id",
    username: "person",
    contact_email: "hello@example.com",
    email_subject: "Hello",
    email_message: "Hi",
    created_at: "now",
  };
  assert.equal(fromRow(row, "login@example.com").complete, true);
  assert.equal(
    fromRow({ ...row, email_message: "  " }, "login@example.com").complete,
    false,
  );
});
test("contact validation rejects header injection, whitespace and oversize input", () => {
  for (const email of [
    "bad",
    "a@b",
    "a@b.com\r\nBcc:someone@example.com",
    "hello world@example.com",
    "a".repeat(250) + "@example.com",
  ])
    assert.equal(validEmail(email), false);
  assert.equal(validEmail("hello+event@example.com"), true);
});
test("message limits are enforced before save", () => {
  const p = { ...blankProfile, contact_email: "hello@example.com" };
  assert.doesNotThrow(() =>
    validateProfile({
      ...p,
      email_subject: "a".repeat(100),
      email_message: "b".repeat(500),
    }),
  );
  assert.throws(() =>
    validateProfile({ ...p, email_subject: "a".repeat(101) }),
  );
  assert.throws(() =>
    validateProfile({ ...p, email_message: "b".repeat(501) }),
  );
});
