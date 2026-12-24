const GET_PROFILE_OWNER = `
  query GetProfileOwner($slug: String) {
    profile(slug: $slug) {
      __typename
      ... on PublicProfile {
        id
        companyName
      }
    }
  }
`;

export default GET_PROFILE_OWNER;
