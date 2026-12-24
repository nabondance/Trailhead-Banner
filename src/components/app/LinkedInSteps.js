const PROFILE = { href: 'https://www.linkedin.com/in/me/', target: '_blank', rel: 'noopener noreferrer' };

export const LinkedInAppSteps = () => (
  <ol>
    <li>
      Tap your profile photo, then <strong>View profile</strong>.
    </li>
    <li>
      Tap the pencil icon on your banner, then <strong>Change</strong>. No banner yet? Tap the camera icon in its place.
    </li>
    <li>
      Pick your new banner from your photos, then tap <strong>Save</strong>.
    </li>
  </ol>
);

export const LinkedInComputerSteps = () => (
  <ol>
    <li>
      Open <a {...PROFILE}>your LinkedIn profile</a>.
    </li>
    <li>Click the pencil icon on your banner.</li>
    <li>
      Click <strong>Change photo</strong>, upload your new banner, then <strong>Save</strong>.
    </li>
  </ol>
);

export const LinkedInCompanySteps = () => (
  <ol>
    <li>On a computer, open your company page on LinkedIn as an admin.</li>
    <li>Click the icon on the cover image.</li>
    <li>Upload your new banner, then save.</li>
  </ol>
);
