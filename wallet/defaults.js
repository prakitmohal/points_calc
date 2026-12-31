// Fictional spending and benefit estimates for the sample wallet.
const initial = {
  "categories": {
    "groceries": "Groceries",
    "rest": "Dining",
    "gas": "Gas",
    "airfare": "Airfare",
    "hotels": "Hotels",
    "travel": "Other travel",
    "freedom": "Rotating categories",
    "entertainment": "Entertainment",
    "streaming": "Streaming",
    "default": "Other"
  },
  "spending": [
    {
      "name": "Groceries",
      "category": "groceries",
      "amount": 3600,
      "excluded": "",
      "on": true
    },
    {
      "name": "Groceries \u00b7 no Amex",
      "category": "groceries",
      "amount": 400,
      "excluded": "Amex",
      "on": true
    },
    {
      "name": "Dining",
      "category": "rest",
      "amount": 1800,
      "excluded": "",
      "on": true
    },
    {
      "name": "Dining \u00b7 no Amex",
      "category": "rest",
      "amount": 200,
      "excluded": "Amex",
      "on": true
    },
    {
      "name": "Gas",
      "category": "gas",
      "amount": 1200,
      "excluded": "",
      "on": true
    },
    {
      "name": "Airfare",
      "category": "airfare",
      "amount": 1000,
      "excluded": "",
      "on": true
    },
    {
      "name": "Hotels",
      "category": "hotels",
      "amount": 800,
      "excluded": "",
      "on": true
    },
    {
      "name": "Other travel",
      "category": "travel",
      "amount": 600,
      "excluded": "",
      "on": true
    },
    {
      "name": "Rotating categories",
      "category": "freedom",
      "amount": 4000,
      "excluded": "",
      "on": true
    },
    {
      "name": "Everything else",
      "category": "default",
      "amount": 12000,
      "excluded": "",
      "on": true
    }
  ],
  "cards": {
    "plat": {
      "name": "Platinum",
      "issuer": "American Express",
      "network": "Amex",
      "fee": 795,
      "benefits": 500,
      "on": true,
      "color": "858e99",
      "currency": "amex",
      "base": 1,
      "rates": {
        "airfare": 5.0
      }
    },
    "gold": {
      "name": "Gold",
      "issuer": "American Express",
      "network": "Amex",
      "fee": 325,
      "benefits": 200,
      "on": true,
      "color": "bb8830",
      "currency": "amex",
      "base": 1,
      "rates": {
        "airfare": 3.0,
        "groceries": 4.0,
        "rest": 4.0
      }
    },
    "green": {
      "name": "Green",
      "issuer": "American Express",
      "network": "Amex",
      "fee": 150,
      "benefits": 0,
      "on": true,
      "color": "217558",
      "currency": "amex",
      "base": 1,
      "rates": {
        "airfare": 3.0,
        "hotels": 3.0,
        "rest": 3.0,
        "travel": 3.0
      }
    },
    "venturex": {
      "name": "Venture X",
      "issuer": "Capital One",
      "network": "Visa",
      "fee": 395,
      "benefits": 300,
      "on": true,
      "color": "152f58",
      "currency": "capone",
      "base": 2.0,
      "rates": {}
    },
    "csr": {
      "name": "Sapphire Reserve",
      "issuer": "Chase",
      "network": "Visa",
      "fee": 795,
      "benefits": 450,
      "on": true,
      "color": "1c2234",
      "currency": "chase",
      "base": 1,
      "rates": {
        "airfare": 3.0,
        "hotels": 3.0,
        "rest": 3.0,
        "travel": 3.0
      }
    },
    "csp": {
      "name": "Sapphire Preferred",
      "issuer": "Chase",
      "network": "Visa",
      "fee": 95,
      "benefits": 0,
      "on": true,
      "color": "185598",
      "currency": "chase",
      "base": 1,
      "rates": {
        "airfare": 2.1,
        "hotels": 2.1,
        "rest": 3.1,
        "travel": 2.1,
        "gas": 3
      }
    },
    "cff": {
      "name": "Freedom Flex",
      "issuer": "Chase",
      "network": "Mastercard",
      "fee": 0,
      "benefits": 0,
      "on": true,
      "color": "389ad6",
      "currency": "chase",
      "base": 1,
      "rates": {
        "freedom": 5.0
      }
    },
    "cfu": {
      "name": "Freedom Unlimited",
      "issuer": "Chase",
      "network": "Visa",
      "fee": 0,
      "benefits": 0,
      "on": false,
      "color": "2055ac",
      "currency": "chase",
      "base": 1.5,
      "rates": {
        "rest": 3.0
      }
    },
    "premier": {
      "name": "Premier",
      "issuer": "Citi",
      "network": "Mastercard",
      "fee": 95,
      "benefits": 0,
      "on": false,
      "color": "245971",
      "currency": "citi",
      "base": 1,
      "rates": {
        "airfare": 3.0,
        "gas": 3.0,
        "groceries": 3.0,
        "hotels": 3.0,
        "rest": 3.0
      }
    },
    "double": {
      "name": "Double Cash",
      "issuer": "Citi",
      "network": "Mastercard",
      "fee": 0,
      "benefits": 0,
      "on": false,
      "color": "18959b",
      "currency": "citi",
      "base": 2.0,
      "rates": {}
    },
    "savor": {
      "name": "Savor",
      "issuer": "Capital One",
      "network": "Mastercard",
      "fee": 0,
      "benefits": 0,
      "on": true,
      "color": "c05823",
      "currency": "cash",
      "base": 1,
      "rates": {
        "groceries": 3,
        "rest": 3,
        "entertainment": 3,
        "streaming": 3
      }
    }
  },
  "programs": {
    "amex": {
      "name": "Membership Rewards",
      "value": 1.7,
      "fallback": 1.0,
      "requires": []
    },
    "capone": {
      "name": "Venture miles",
      "value": 1.7,
      "fallback": 1.0,
      "requires": []
    },
    "chase": {
      "name": "Ultimate Rewards",
      "value": 1.7,
      "fallback": 1.0,
      "requires": [
        "csp",
        "csr"
      ]
    },
    "citi": {
      "name": "ThankYou Points",
      "value": 1.7,
      "fallback": 1.0,
      "requires": [
        "premier"
      ]
    }
  }
};
