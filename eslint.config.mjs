import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier/flat';

const eslintConfig = [
  ...nextCoreWebVitals,
  {
    // The snow globe's 3D scene (react-three-fiber) moves particles, uniforms and
    // shared physics state in place every frame, and seeds particles with
    // Math.random once in useMemo: that is how r3f works, not a render bug.
    files: ['src/components/SnowGlobeScene.js', 'src/components/snowglobe/**/*.js'],
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
    },
  },
  prettier,
];

export default eslintConfig;
