export const digitalServices = [
  {
    id: 'upi',
    name: 'UPI Payments',
    category: 'Payments',
    description: 'Explore instant digital payments without visiting a branch.',
    minutes: 20,
    instructions: [
      'Open your bank-approved UPI application.',
      'Verify the intended recipient.',
      'Review the payment before confirming.'
    ]
  },
  {
    id: 'transfer',
    name: 'Fund Transfer',
    category: 'Payments',
    description: 'Explore NEFT, IMPS and other online transfer options.',
    minutes: 30,
    instructions: [
      'Sign in through your official banking application.',
      'Select the supported transfer method.',
      'Verify beneficiary details and applicable charges.'
    ]
  },
  {
    id: 'statement',
    name: 'Account Statement',
    category: 'Account',
    description: 'Download a synthetic account statement for demonstration.',
    minutes: 25,
    instructions: [
      'Choose the account statement service.',
      'Review the sample transaction information.',
      'Download the demonstration PDF.'
    ]
  },
  {
    id: 'balance',
    name: 'Balance Enquiry',
    category: 'Account',
    description: 'Explore digital balance enquiry alternatives.',
    minutes: 15,
    instructions: [
      'Open your official banking application.',
      'Navigate to your account overview.',
      'View your available balance securely.'
    ]
  },
  {
    id: 'kyc',
    name: 'Digital KYC',
    category: 'Account',
    description: 'Discover eligible online identity verification options.',
    minutes: 40,
    instructions: [
      'Check whether your bank supports digital KYC.',
      'Review the official document requirements.',
      'Complete verification only through approved channels.'
    ]
  },
  {
    id: 'card',
    name: 'Debit Card Controls',
    category: 'Cards',
    description: 'Explore card locking and transaction control features.',
    minutes: 20,
    instructions: [
      'Open the card management section of your bank app.',
      'Select the required card control.',
      'Review and confirm through the official application.'
    ]
  },
  {
    id: 'bill',
    name: 'Bill Payments',
    category: 'Payments',
    description: 'Discover online utility and recurring bill payments.',
    minutes: 20,
    instructions: [
      'Select an approved digital payment platform.',
      'Choose the biller and verify your bill.',
      'Review the amount before payment.'
    ]
  },
  {
    id: 'cheque',
    name: 'Cheque Services',
    category: 'Account',
    description: 'Explore online cheque book requests and status enquiries.',
    minutes: 25,
    instructions: [
      'Open your official banking portal.',
      'Navigate to cheque services.',
      'Select an available request or enquiry.'
    ]
  }
]

export type DigitalService = typeof digitalServices[number]
