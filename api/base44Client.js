// Mock base44 client for local development
export const base44 = {
  auth: {
    me: async () => null, // Not logged in
    logout: () => {},
    redirectToLogin: () => {}
  },
  entities: {
    CleanerProfile: {
      filter: async () => []
    },
    ClientProfile: {
      filter: async () => []
    },
    PaymentSettings: {
      list: async () => [{
        id: 1,
        pix_key: '51980330422',
        pix_key_type: 'phone',
        bank_name: 'Banco do Brasil',
        account_number: '00003263914014',
        agency: '',
        accept_pix: true,
        accept_credit_card: true,
        accept_debit_card: true,
        accept_boleto: true,
        accept_transfer: true,
        agency_fee_percentage: 40,
        first_hour_price: 40,
        additional_hour_price: 20,
        products_price: 30,
        reward_bonus: 50,
        reward_threshold: 10
      }],
      create: async (data) => console.log('Created PaymentSettings:', data),
      update: async (id, data) => console.log('Updated PaymentSettings:', id, data)
    }
  }
};