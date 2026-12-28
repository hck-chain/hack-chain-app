// backend/tests/referralModels.test.js
//
// Rules the Referral model enforces by itself. Runs on an in-memory SQLite and defines its own
// models: loading ../models would call dotenv and could point sync()/destroy() at whatever
// database the developer's .env names, including production.
const SequelizePkg = require("sequelize");

jest.setTimeout(15000);

describe("Referrals Models", () => {
  let sequelize, User, Referral;
  let referrer, referred;

  beforeAll(() => {
    sequelize = new SequelizePkg.Sequelize("sqlite::memory:", {
      logging: false,
      pool: { max: 1, min: 1, idle: Infinity, evict: false },
    });
    const { DataTypes } = SequelizePkg;

    User = require("../models/users")(sequelize, DataTypes);
    Referral = require("../models/referrals")(sequelize, DataTypes);
    const IncentivesPoolLedger = require("../models/incentivesPoolLedger")(sequelize, DataTypes);

    const models = { User, Referral, IncentivesPoolLedger };
    Referral.associate(models);
    IncentivesPoolLedger.associate(models);
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    // A fresh schema per test, so a rejected insert in one test cannot leak into the next.
    await sequelize.sync({ force: true });

    referrer = await User.create({ wallet_address: "0x_test_referrer_1", role: "student", nonce: "nonce1", referral_code: "TREF0001" });
    referred = await User.create({ wallet_address: "0x_test_referred_1", role: "student", nonce: "nonce2", referral_code: "TREF0002" });
  });

  const newReferral = (overrides = {}) =>
    Referral.create({
      referrer_user_id: referrer.id,
      referred_user_id: referred.id,
      referral_code_used: "REF12345",
      ...overrides,
    });

  it("starts a new referral as pending_stake and not under review", async () => {
    const ref = await newReferral();

    expect(ref.status).toBe("pending_stake");
    expect(ref.requires_review).toBe(false);
  });

  it("rejects a second referral for the same referred user", async () => {
    await newReferral();

    await expect(newReferral()).rejects.toMatchObject({ name: "SequelizeUniqueConstraintError" });
    expect(await Referral.count()).toBe(1);
  });

  it("rejects a status outside the allowed list", async () => {
    await expect(newReferral({ status: "invalid_status" })).rejects.toMatchObject({
      name: "SequelizeValidationError",
    });
    expect(await Referral.count()).toBe(0);
  });

  it("rejects a payout_tx_hash already used by another referral", async () => {
    await newReferral({ payout_tx_hash: "0xABC" });
    const another = await User.create({ wallet_address: "0x_test_extra_1", role: "student", nonce: "nonce3" });

    await expect(
      newReferral({ referred_user_id: another.id, payout_tx_hash: "0xABC" })
    ).rejects.toMatchObject({ name: "SequelizeUniqueConstraintError" });
    expect(await Referral.count()).toBe(1);
  });

  it("rejects a user referring themselves", async () => {
    await expect(newReferral({ referred_user_id: referrer.id })).rejects.toThrow(
      "referrer_user_id must differ from referred_user_id"
    );
    expect(await Referral.count()).toBe(0);
  });
});
