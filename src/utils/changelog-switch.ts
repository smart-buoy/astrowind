/** The changelog is off unless CHANGELOG_ENABLED is exactly "true". netlify.toml sets it for each kind of deploy. */
export const isChangelogEnabled = (value = process.env.CHANGELOG_ENABLED): boolean => value === 'true';
