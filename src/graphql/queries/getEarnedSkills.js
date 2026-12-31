const GET_EARNED_SKILLS = `
  query GetEarnedSkills($slug: String, $hasSlug: Boolean!) {
    profile(slug: $slug) @include(if: $hasSlug) {
      __typename
      ... on PublicProfile {
        earnedSkills {
          earnedPointsSum
          skill {
            name
          }
        }
      }
    }
  }
`;

export default GET_EARNED_SKILLS;
