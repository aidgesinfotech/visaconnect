/** Canonical visa purpose / category labels used across UI, filters, and country tags. */
/** Display order: legacy core types first, then Business + Transit. */
export const VISA_TYPES = ['Tourist', 'Student', 'Work', 'Residency', 'Business', 'Transit'];

export const VISA_TYPE_FILTERS = ['All', ...VISA_TYPES];

export const VISA_TYPE_LABELS = {
  Tourist: 'Visitor',
  Business: 'Business',
  Transit: 'Transit',
  Student: 'Student',
  Work: 'Work',
  Residency: 'Residency',
};

/** Ensure Business + Transit sit in a country’s category list without dropping custom tags. */
export function withCoreVisaTypes(categories = []) {
  const list = Array.isArray(categories) ? [...categories] : [];
  for (const type of ['Business', 'Transit']) {
    if (!list.includes(type)) list.push(type);
  }
  return list;
}
