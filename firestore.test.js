const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_123";
const BOB_UID = "bob_456";
const ADMIN_UID = "admin_rogerchen";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users cannot read or write any collection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("journals").get());
  await assertFails(unauthDb.collection("app_config").doc("donate").get());
  await assertFails(unauthDb.collection("donations").get());
});

test("User profile create, partial update, and cross-user isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, { email: "alice@gmail.com", email_verified: true }).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID, { email: "bob@gmail.com", email_verified: true }).firestore();
  const now = new Date(Date.now() - 2000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Alice Nguyen",
      email: "alice@gmail.com",
      preferredScene: "AUTO",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Partial update allowed fields
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      preferredScene: "SUNNY",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Cross-user read & write must fail
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).update({ displayName: "Hacked", updatedAt: new Date(Date.now() - 500) }));

  // Future timestamp must fail
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      preferredScene: "RAIN",
      updatedAt: new Date(Date.now() + 60000),
    })
  );
});

test("User journal subcollection CRUD, schema validation, and isolation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, { email: "alice@gmail.com", email_verified: true }).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID, { email: "bob@gmail.com", email_verified: true }).firestore();
  const now = new Date(Date.now() - 3000);

  // Create without @DocumentId `id` field
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("journals").doc("entry_1").set({
      userId: ALICE_UID,
      title: "Buổi sáng Hà Nội",
      content: "Trời mát nhẹ 23 độ, uống cà phê ngắm phố.",
      mood: "BINH_YEN",
      weatherSnapshot: "Hà Nội · 23°C · Ít mây",
      locationName: "Hà Nội",
      createdAt: now,
      updatedAt: now,
    })
  );

  // List own journals succeeds
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("journals").get());

  // Update mutable fields succeeds
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("journals").doc("entry_1").update({
      title: "Buổi sáng Hà Nội tuyệt đẹp",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Ghost field / @DocumentId `id` rejection
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("journals").doc("entry_2").set({
      id: "entry_2",
      userId: ALICE_UID,
      title: "Ghost",
      content: "Has id field",
      mood: "VUI_VE",
      weatherSnapshot: "",
      locationName: "",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Bob cannot read or write Alice's journals
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("journals").get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("journals").doc("entry_1").get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("journals").doc("entry_1").delete());
});

test("Donate config: signed-in users can read, only verified admin can write", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, { email: "alice@gmail.com", email_verified: true }).firestore();
  const spoofedAdminDb = testEnv.authenticatedContext("spoof_1", { email: "tranthanh071990qt@gmail.com", email_verified: false }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: "tranthanh071990qt@gmail.com", email_verified: true }).firestore();
  const now = new Date(Date.now() - 1500);

  const donatePayload = {
    bankName: "Vietcombank",
    accountNumber: "1029384756",
    accountHolder: "ROGERCHEN",
    contactEmail: "tranthanh071990qt@gmail.com",
    contactPhone: "0900000000",
    donateMessage: "Cảm ơn bạn đã ủng hộ tác giả phát triển GoodWeather VN!",
    qrImageUrl: "",
    qrImageBase64: "",
    updatedBy: "tranthanh071990qt@gmail.com",
    updatedAt: now,
  };

  // Normal user and unverified email spoof cannot write donate config
  await assertFails(aliceDb.collection("app_config").doc("donate").set(donatePayload));
  await assertFails(spoofedAdminDb.collection("app_config").doc("donate").set(donatePayload));

  // Verified admin succeeds
  await assertSucceeds(adminDb.collection("app_config").doc("donate").set(donatePayload));

  // Signed-in user can read donate config
  await assertSucceeds(aliceDb.collection("app_config").doc("donate").get());
});

test("Donations: owner create/query and admin confirm", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, { email: "alice@gmail.com", email_verified: true }).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID, { email: "bob@gmail.com", email_verified: true }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: "tranthanh071990qt@gmail.com", email_verified: true }).firestore();
  const now = new Date(Date.now() - 1500);

  await assertSucceeds(
    aliceDb.collection("donations").doc("don_1").set({
      userId: ALICE_UID,
      userName: "Alice",
      amountVnd: 50000,
      message: "App rất đẹp!",
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Cannot self-confirm on create
  await assertFails(
    aliceDb.collection("donations").doc("don_2").set({
      userId: ALICE_UID,
      userName: "Alice",
      amountVnd: 50000,
      message: "Self confirm",
      status: "CONFIRMED",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Scoped query succeeds; unfiltered query fails for non-admin
  await assertSucceeds(aliceDb.collection("donations").where("userId", "==", ALICE_UID).get());
  await assertFails(aliceDb.collection("donations").get());
  await assertFails(bobDb.collection("donations").doc("don_1").get());

  // Admin can list all and confirm
  await assertSucceeds(adminDb.collection("donations").get());
  await assertSucceeds(
    adminDb.collection("donations").doc("don_1").update({
      status: "CONFIRMED",
      updatedAt: new Date(Date.now() - 500),
    })
  );
});
