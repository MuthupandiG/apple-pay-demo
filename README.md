# Apple Pay SDK Demo (simulated)

Expo / React Native banking demo: dashboard, card detail, stepper-based Apple Wallet provisioning with
"behind the scenes" activity, and a simulated Apple Pay sheet (Face ID + bank authorisation) with multi-card selection.
Nothing here calls real PassKit/Apple Pay.

## Run
    npm install
    npx expo install --fix
    npx expo start -c        # i = iOS simulator, QR = Expo Go, w = web
    npm run format           # Prettier

## Structure
    App.js                      stack navigator + screen registry
    src/theme.js                colours, spacing, formatting helpers
    src/api/mockApi.js          mock issuer routes (cards, provisioning, authorisation) + request log
    src/hooks/useBankData.js    cards, transactions, default Wallet card, API log
    src/hooks/useActivity.js    drives the "behind the scenes" task list
    src/components/             Button, Header, CardView, Stepper, ActivityPanel, StatusPill, ApiLog
    src/screens/                Dashboard, CardDetail, Provisioning, Merchant
    src/payment/                PaySheet, CardPicker

## Demo script
1. Dashboard lists 4 cards (one blocked). Tap a card -> card detail.
2. "Add to Apple Wallet" -> Eligibility -> Terms -> Verify (OTP 123456) -> Add card. The behind-the-scenes panel updates per step.
3. Add a second/third card, then "Try a purchase". In the pay sheet tap "Change" to pick a card.
   $899 flags Business Platinum (only $310 available); $6,000 flags Everyday Debit (over limit).
4. On card detail, "Make default for Apple Pay" sets the pre-selected card.

## Common edits
- Provisioning copy/actors: `ACTIVITY` and `STEPS` in `ProvisioningScreen.js`
- Add a card or rule: `db` / `routes` in `mockApi.js`
- Real backend: replace `request()` in `mockApi.js` with fetch()
- Real Apple Pay: needs Apple entitlement + native build (PKAddPaymentPassViewController, PKPaymentAuthorizationController)
