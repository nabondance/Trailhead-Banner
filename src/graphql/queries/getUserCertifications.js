// Only the fields that are read: the answer is kept in Redis for every profile
const GET_USER_CERTIFICATIONS = `
  query GetUserCertifications($slug: String, $hasSlug: Boolean!) {
    profile(slug: $slug) @include(if: $hasSlug) {
      __typename
      id
      ... on PublicProfile {
        credential {
          certifications {
            dateCompleted
            dateExpired
            logoUrl
            maintenanceDueDate
            product
            status {
              __typename
              title
              expired
            }
            title
          }
        }
      }
    }
  }
`;

export default GET_USER_CERTIFICATIONS;
