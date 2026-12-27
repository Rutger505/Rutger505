const ENDPOINT = "https://api.github.com/graphql";

async function query(token, text, variables) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: text, variables }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`GitHub API returned ${response.status} ${response.statusText}`);
  }
  const { data, errors } = await response.json();
  if (errors) {
    throw new Error(`GitHub API: ${errors.map((e) => e.message).join("; ")}`);
  }
  if (!data.user) throw new Error(`GitHub user ${variables.login} not found`);
  return data.user;
}

export async function fetchContributionDays(token, login) {
  const user = await query(
    token,
    `query($login: String!) {
      user(login: $login) { contributionsCollection { contributionYears } }
    }`,
    { login },
  );
  const years = user.contributionsCollection.contributionYears;

  const perYear = await Promise.all(
    years.map(async (year) => {
      const { contributionsCollection } = await query(
        token,
        `query($login: String!, $from: DateTime!, $to: DateTime!) {
          user(login: $login) {
            contributionsCollection(from: $from, to: $to) {
              contributionCalendar {
                weeks { contributionDays { date contributionCount } }
              }
            }
          }
        }`,
        { login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
      );
      const days = contributionsCollection.contributionCalendar.weeks
        .flatMap((week) => week.contributionDays)
        .map((day) => ({ date: day.date, count: day.contributionCount }));
      console.log(`Fetched ${year}: ${days.length} days`);
      return days;
    }),
  );
  return perYear.flat();
}
