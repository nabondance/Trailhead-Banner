/**
 * Saves a Blob as a file from the browser.
 * The link must be in the page (Firefox, some Safari versions ignore clicks on
 * detached links), and those browsers start the download after click()
 * returns, so the file is freed a minute later rather than right away.
 * @param {Blob} blob
 * @param {string} fileName
 */
export function downloadBlob(blob, fileName) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
