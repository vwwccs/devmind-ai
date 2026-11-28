
export type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
};

export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  private: boolean;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
};

export type GitHubFile = {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  html_url?: string;
  download_url?: string | null;
};

const API_URL = 'https://api.github.com';

function createHeaders(token?: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : {}),
  };
}

async function githubRequest<T>(
  endpoint: string,
  token?: string
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: createHeaders(token),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('GitHub token недействителен.');
    }

    if (response.status === 403) {
      throw new Error(
        'GitHub ограничил запрос. Проверьте лимит API или разрешения.'
      );
    }

    if (response.status === 404) {
      throw new Error('Репозиторий или ресурс не найден.');
    }

    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getGitHubUser(
  token: string
): Promise<GitHubUser> {
  if (!token.trim()) {
    throw new Error('Введите GitHub token.');
  }

  return githubRequest<GitHubUser>('/user', token);
}

export async function getGitHubRepositories(
  token: string
): Promise<GitHubRepository[]> {
  if (!token.trim()) {
    throw new Error('Введите GitHub token.');
  }

  return githubRequest<GitHubRepository[]>(
    '/user/repos?sort=updated&per_page=100',
    token
  );
}

export async function getRepositoryFiles(
  owner: string,
  repository: string,
  path = '',
  token?: string
): Promise<GitHubFile[]> {
  const safeOwner = encodeURIComponent(owner);
  const safeRepository = encodeURIComponent(repository);
  const safePath = path
    .split('/')
    .filter(Boolean)
    .map(encodeURIComponent)
    .join('/');

  const endpoint =
    `/repos/${safeOwner}/${safeRepository}/contents` +
    (safePath ? `/${safePath}` : '');

  const result = await githubRequest<
    GitHubFile | GitHubFile[]
  >(endpoint, token);

  return Array.isArray(result) ? result : [result];
}
