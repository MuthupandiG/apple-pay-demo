/**
 * Mock issuer backend (MSW-equivalent, no native deps).
 * - `routes` is the route table: "METHOD /path" -> handler(body) => [status, json]
 * - `request()` adds latency, logs traffic, and throws on status >= 400.
 * To use a real backend, replace the body of `request()` with fetch().
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randomId = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const db = {
  otp: '123456',
  cards: [
    {
      id: 'c1',
      name: 'Visa Classic',
      type: 'Debit',
      network: 'Visa',
      last4: '4821',
      balance: 12480.55,
      limit: 5000,
      color: '#12263F',
      status: 'active',
      provisioned: false,
      thumbnail: require('../assets/visa-classic-800x450.png'),
    },
    {
      id: 'c2',
      name: 'Visa Gold',
      type: 'Credit',
      network: 'Visa',
      last4: '7730',
      balance: 1920.0,
      limit: 8000,
      color: '#3B3A36',
      status: 'active',
      provisioned: false,
      thumbnail: require('../assets/visa-gold-800x450.png'),
    },
    {
      id: 'c3',
      name: 'Visa Infinite',
      type: 'Debit',
      network: 'Visa',
      last4: '9912',
      balance: 310.2,
      limit: 0,
      color: '#7A2E2E',
      status: 'active',
      provisioned: false,
      thumbnail: require('../assets/visa-infinite-800x450.png'),
    },
    {
      id: 'c4',
      name: 'Visa Platinum',
      type: 'Credit',
      network: 'Visa',
      last4: '1005',
      balance: 0,
      limit: 15000,
      color: '#0F5C4D',
      status: 'blocked',
      provisioned: false,
      thumbnail: require('../assets/visa-platinum-800x450.png'),
    },
  ],
  txns: [
    {
      id: 't0',
      cardId: 'c1',
      merchant: 'Corner Bakery',
      amount: 6.4,
      status: 'approved',
      ts: Date.now() - 86400000,
    },
  ],
};

let listeners = [];
export const onApiLog = (fn) => {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
};

const findCard = (id) => db.cards.find((c) => c.id === id);

const routes = {
  'GET /cards': () => [200, db.cards.map((c) => ({ ...c }))], // copies, so React sees changes
  'GET /transactions': () => [200, db.txns.map((t) => ({ ...t }))],

  'POST /provisioning/eligibility': ({ cardId }) => {
    const card = findCard(cardId);
    if (!card) return [404, { error: 'CARD_NOT_FOUND' }];
    if (card.status !== 'active') {
      return [
        200,
        { eligible: false, reason: 'This card is blocked, so it can’t be added to Apple Wallet.' },
      ];
    }
    return [200, { eligible: true, stepUp: 'SMS_OTP', terms: 'Mock issuer terms v3.2' }];
  },

  'POST /provisioning/start': () => [
    200,
    {
      provisioningId: 'PRV-' + randomId(),
      // Real flow: encryptedPassData, activationData, ephemeralPublicKey from the issuer HSM.
      encryptedPassData: 'b64:' + randomId() + randomId(),
      activationData: 'b64:' + randomId(),
      ephemeralPublicKey: 'b64:' + randomId(),
      otpSentTo: '•••• •• 4417',
    },
  ],

  'POST /provisioning/verify': ({ cardId, otp }) => {
    if (otp !== db.otp) return [401, { error: 'OTP_INVALID', message: 'That code is not right. Try again.' }];
    findCard(cardId).provisioned = true;
    return [
      200,
      {
        tokenState: 'ACTIVE',
        dpanLast4: String(1000 + Math.floor(Math.random() * 8999)),
        tokenRef: 'TKN-' + randomId(),
      },
    ];
  },

  'POST /payments/authorize': ({ cardId, amount, merchant, cryptogram }) => {
    const card = findCard(cardId);
    if (!card || !card.provisioned) return [403, { status: 'declined', reason: 'TOKEN_NOT_ACTIVE' }];
    if (!cryptogram) return [400, { status: 'declined', reason: 'CRYPTOGRAM_MISSING' }];

    let result;
    if (amount > card.limit) {
      result = { status: 'declined', reason: 'OVER_LIMIT', message: 'Amount is over the card limit.' };
    } else if (amount > card.balance) {
      result = { status: 'declined', reason: 'INSUFFICIENT_FUNDS', message: 'Not enough available funds.' };
    } else {
      card.balance = +(card.balance - amount).toFixed(2);
      result = {
        status: 'approved',
        authCode: randomId(),
        riskScore: amount > 800 ? 'MEDIUM' : 'LOW',
        message: 'Approved',
      };
    }
    db.txns.unshift({
      id: 't' + randomId(),
      cardId,
      merchant,
      amount,
      status: result.status,
      ts: Date.now(),
    });
    return [200, result];
  },
};

export async function request(method, path, body) {
  const startedAt = Date.now();
  await sleep(450 + Math.random() * 500);

  const handler = routes[`${method} ${path}`];
  const [status, data] = handler ? handler(body || {}) : [404, { error: 'NOT_FOUND' }];

  const entry = { id: randomId(), method, path, status, ms: Date.now() - startedAt };
  listeners.forEach((l) => l(entry));

  if (status >= 400) {
    const error = new Error(data.message || data.error || 'Request failed');
    error.data = data;
    throw error;
  }
  return data;
}
