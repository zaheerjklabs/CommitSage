import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

type CommitRequestBody = {
  username?: string;
  accessToken?: string;
  repository?: string;
  days?: Record<string, number>;
};

type PlannedCommit = {
  dateString: string;
  formattedDate: string;
  message: string;
  fileContent: string;
};

type GitHubApiError = Error & { status?: number };

const GITHUB_API_BASE = "https://api.github.com";
const TARGET_FILE = "README22.md";
const SAFE_GITHUB_NAME = /^[A-Za-z0-9._-]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PARALLEL_BATCH_SIZE = 10;

const randomNumber0to59 = (): string =>
  Math.floor(Math.random() * 60)
    .toString()
    .padStart(2, "0");

const encodeBranchRef = (branch: string): string =>
  branch.split("/").map(encodeURIComponent).join("/");

function parseRepository(
  rawUsername: string,
  rawRepository: string
): { owner: string; repo: string } {
  const cleanedRepo = rawRepository.trim().replace(/\/+$/, "");

  // Allow full GitHub URL (e.g. https://github.com/owner/repo or .git)
  const urlMatch = cleanedRepo.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?$/i
  );
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }

  // Allow owner/repo shorthand
  const parts = cleanedRepo.split("/");
  if (parts.length === 2 && parts[0] && parts[1]) {
    return { owner: parts[0], repo: parts[1].replace(/\.git$/i, "") };
  }

  // Default: plain repository name under the provided username
  return {
    owner: rawUsername.trim(),
    repo: cleanedRepo.replace(/\.git$/i, ""),
  };
}

function sanitizeErrorMessage(message: string, token?: string): string {
  let safe = message;
  if (token) {
    safe = safe.split(token).join("[REDACTED]");
  }
  return safe.replace(/(?:github_pat_|ghp_)[A-Za-z0-9_]+/g, "[REDACTED]");
}

async function githubRequest<T>(
  endpoint: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "CommitSage",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = (await response.json()) as { message?: string };
      if (errorBody?.message) {
        detail = errorBody.message;
      }
    } catch {
      // Ignore non-JSON error responses
    }

    const err: GitHubApiError = new Error(
      detail
        ? `GitHub API error (${response.status}): ${detail}`
        : `GitHub API error (${response.status})`
    );
    err.status = response.status;
    throw err;
  }

  return (await response.json()) as T;
}

async function mapInBatches<T, R>(
  items: T[],
  batchSize: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  for (let start = 0; start < items.length; start += batchSize) {
    const slice = items.slice(start, start + batchSize);
    const batchResults = await Promise.all(
      slice.map((item, offset) => worker(item, start + offset))
    );
    for (let i = 0; i < batchResults.length; i++) {
      results[start + i] = batchResults[i];
    }
  }
  return results;
}

async function resolveAuthor(
  token: string,
  fallbackUsername: string
): Promise<{ name: string; email: string }> {
  try {
    const user = await githubRequest<{
      id?: number;
      login?: string;
      name?: string | null;
    }>("/user", token);
    const login = user.login || fallbackUsername;
    const email = user.id
      ? `${user.id}+${login}@users.noreply.github.com`
      : `${login}@users.noreply.github.com`;
    return { name: user.name || login, email };
  } catch {
    return {
      name: fallbackUsername,
      email: `${fallbackUsername}@users.noreply.github.com`,
    };
  }
}

async function fetchExistingFileContent(
  owner: string,
  repo: string,
  ref: string,
  token: string
): Promise<string> {
  try {
    const file = await githubRequest<{
      content?: string;
      encoding?: string;
      sha?: string;
    }>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
        repo
      )}/contents/${TARGET_FILE}?ref=${encodeURIComponent(ref)}`,
      token
    );

    if (file.encoding === "base64" && typeof file.content === "string") {
      return Buffer.from(file.content.replace(/\s+/g, ""), "base64").toString(
        "utf-8"
      );
    }

    if (file.sha) {
      const blob = await githubRequest<{ content: string; encoding: string }>(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
          repo
        )}/git/blobs/${file.sha}`,
        token
      );
      if (blob.encoding === "base64") {
        return Buffer.from(blob.content.replace(/\s+/g, ""), "base64").toString(
          "utf-8"
        );
      }
      return blob.content;
    }

    return "";
  } catch (err) {
    if ((err as GitHubApiError).status === 404) {
      return "";
    }
    throw err;
  }
}

export async function POST(req: NextRequest) {
  let rawToken: string | undefined;

  try {
    const body: CommitRequestBody = await req.json();
    const username = body.username?.trim() ?? "";
    const accessToken = body.accessToken?.trim() ?? "";
    const repository = body.repository?.trim() ?? "";
    const days = body.days;
    rawToken = accessToken;

    if (!username || !accessToken || !repository) {
      return NextResponse.json(
        { error: "Username, access token, and repository are required." },
        { status: 400 }
      );
    }

    if (!days || typeof days !== "object" || Object.keys(days).length === 0) {
      return NextResponse.json(
        { error: "Please select at least one date." },
        { status: 400 }
      );
    }

    const { owner, repo } = parseRepository(username, repository);
    if (!SAFE_GITHUB_NAME.test(owner) || !SAFE_GITHUB_NAME.test(repo)) {
      return NextResponse.json(
        {
          error:
            "Invalid repository name. Enter a repository name (e.g. my-repo) or GitHub URL.",
        },
        { status: 400 }
      );
    }

    const sortedDays = Object.entries(days).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    const totalRequested = sortedDays.reduce((sum, [dateStr, count]) => {
      if (!DATE_PATTERN.test(dateStr)) {
        throw new Error(`Invalid date format: ${dateStr}`);
      }
      if (!Number.isInteger(count) || count < 1 || count > 20) {
        throw new Error(`Invalid commit count for ${dateStr}`);
      }
      return sum + count;
    }, 0);

    if (totalRequested === 0) {
      return NextResponse.json(
        { error: "No commits to create." },
        { status: 400 }
      );
    }

    const repoPath = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}`;

    const [repoInfo, author] = await Promise.all([
      githubRequest<{ default_branch: string }>(repoPath, accessToken),
      resolveAuthor(accessToken, username),
    ]);

    const defaultBranch = repoInfo.default_branch;
    const encodedBranch = encodeBranchRef(defaultBranch);

    let headSha: string | null = null;
    let baseTreeSha: string | null = null;
    let existingContent = "";

    try {
      const refData = await githubRequest<{ object: { sha: string } }>(
        `${repoPath}/git/ref/heads/${encodedBranch}`,
        accessToken
      );
      headSha = refData.object.sha;

      const [commitData, fileContent] = await Promise.all([
        githubRequest<{ tree: { sha: string } }>(
          `${repoPath}/git/commits/${headSha}`,
          accessToken
        ),
        fetchExistingFileContent(owner, repo, headSha, accessToken),
      ]);
      baseTreeSha = commitData.tree.sha;
      existingContent = fileContent;
    } catch (err) {
      if ((err as GitHubApiError).status !== 409) {
        throw err;
      }
      // Empty repository — we will initialize it with the first planned commit below.
    }

    const plannedCommits: PlannedCommit[] = [];
    let rollingContent = existingContent;

    for (const [dateString, commitCount] of sortedDays) {
      for (let i = 0; i < commitCount; i++) {
        const formattedDate = `${dateString}T12:${randomNumber0to59()}:${randomNumber0to59()}Z`;
        const message = `Committed on ${dateString} ${formattedDate}`;
        rollingContent = rollingContent
          ? `${rollingContent}\n${message}`
          : message;

        plannedCommits.push({
          dateString,
          formattedDate,
          message,
          fileContent: rollingContent,
        });
      }
    }

    let remainingCommits = plannedCommits;

    if (!headSha || !baseTreeSha) {
      const firstCommit = plannedCommits[0];
      const initResult = await githubRequest<{
        commit: { sha: string; tree: { sha: string } };
      }>(`${repoPath}/contents/${TARGET_FILE}`, accessToken, {
        method: "PUT",
        body: JSON.stringify({
          message: firstCommit.message,
          content: Buffer.from(firstCommit.fileContent, "utf-8").toString(
            "base64"
          ),
          branch: defaultBranch,
          author: {
            name: author.name,
            email: author.email,
            date: firstCommit.formattedDate,
          },
          committer: {
            name: author.name,
            email: author.email,
            date: firstCommit.formattedDate,
          },
        }),
      });

      headSha = initResult.commit.sha;
      baseTreeSha = initResult.commit.tree.sha;
      remainingCommits = plannedCommits.slice(1);
    }

    if (remainingCommits.length > 0) {
      // Blobs and trees only depend on baseTreeSha, so create them in parallel batches.
      const blobShas = await mapInBatches(
        remainingCommits,
        PARALLEL_BATCH_SIZE,
        async (commit) => {
          const blob = await githubRequest<{ sha: string }>(
            `${repoPath}/git/blobs`,
            accessToken,
            {
              method: "POST",
              body: JSON.stringify({
                content: commit.fileContent,
                encoding: "utf-8",
              }),
            }
          );
          return blob.sha;
        }
      );

      const treeShas = await mapInBatches(
        blobShas,
        PARALLEL_BATCH_SIZE,
        async (blobSha) => {
          const tree = await githubRequest<{ sha: string }>(
            `${repoPath}/git/trees`,
            accessToken,
            {
              method: "POST",
              body: JSON.stringify({
                base_tree: baseTreeSha,
                tree: [
                  {
                    path: TARGET_FILE,
                    mode: "100644",
                    type: "blob",
                    sha: blobSha,
                  },
                ],
              }),
            }
          );
          return tree.sha;
        }
      );

      // Chain commits sequentially so each points to the previous commit as its parent.
      let parentSha = headSha;
      for (let i = 0; i < remainingCommits.length; i++) {
        const commit = remainingCommits[i];
        const created = await githubRequest<{ sha: string }>(
          `${repoPath}/git/commits`,
          accessToken,
          {
            method: "POST",
            body: JSON.stringify({
              message: commit.message,
              tree: treeShas[i],
              parents: [parentSha],
              author: {
                name: author.name,
                email: author.email,
                date: commit.formattedDate,
              },
              committer: {
                name: author.name,
                email: author.email,
                date: commit.formattedDate,
              },
            }),
          }
        );
        parentSha = created.sha;
      }

      await githubRequest(`${repoPath}/git/refs/heads/${encodedBranch}`, accessToken, {
        method: "PATCH",
        body: JSON.stringify({
          sha: parentSha,
          force: false,
        }),
      });
    }

    return NextResponse.json(
      {
        message: `Successfully pushed ${plannedCommits.length} commit${
          plannedCommits.length === 1 ? "" : "s"
        } to ${owner}/${repo}!`,
      },
      { status: 200 }
    );
  } catch (error) {
    const rawMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    const safeMessage = sanitizeErrorMessage(rawMessage, rawToken);
    console.error("Commit route error:", safeMessage);

    const status = (error as GitHubApiError).status;
    let clientMessage = safeMessage;
    let clientStatus = 500;

    if (status === 401) {
      clientMessage = "Authentication failed. Check that your GitHub access token is valid.";
      clientStatus = 401;
    } else if (status === 403) {
      clientMessage =
        "Access denied. Ensure your token has Contents: Read & Write permission for this repository.";
      clientStatus = 403;
    } else if (status === 404) {
      clientMessage =
        "Repository not found or your token does not have access to it.";
      clientStatus = 404;
    } else if (status === 422) {
      clientMessage =
        "Could not update the repository branch (it may have changed). Please try again.";
      clientStatus = 409;
    }

    return NextResponse.json({ error: clientMessage }, { status: clientStatus });
  }
}
