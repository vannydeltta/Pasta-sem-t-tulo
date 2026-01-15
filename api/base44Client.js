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
    }
  }
};