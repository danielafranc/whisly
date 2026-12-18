export function profilePath(username: string) {
  return `/u/${username}`;
}

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "");
}
