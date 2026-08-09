# Gitscope-MCP

# gitscope-mcp

![gitscope-mcp-banner.png](gitscope-mcp-banner.png)**gitscope-mcp** is a Model Context Protocol (MCP) server that gives AI assistants deep, structured insight into local Git repositories.

It transforms raw Git data into AI-friendly context — repository structure, technology stack, commit history, ownership patterns, code hotspots, branch health, and meaningful change summaries — without requiring the assistant to manually execute and interpret Git commands.

Point it at any local Git repository and analyze it through an MCP-compatible AI assistant such as Claude Desktop or Claude Code.

---

# Features

- 📊 Repository summaries with detected technology stack
- 🧩 Automatic technology stack detection from project manifests
- 🔍 Detailed commit inspection and file-level changes
- 📝 Commit explanation with paginated diffs
- 📈 Development timeline and repository evolution analysis
- 🔥 Code hotspot detection using churn and change frequency
- 👤 Repository, directory, and file-level ownership analysis
- ✅ Branch readiness checks before merge/release
- 🔀 Smart difference summaries between branches or commits

---

# Why GitScope?

Modern AI coding assistants can write code, but understanding an existing codebase requires context.

GitScope provides structured repository intelligence so AI assistants can answer questions like:

- "What is this repository built with?"
- "Who owns the authentication module?"
- "What changed in this commit?"
- "Is this branch ready to merge?"
- "Which files are becoming unstable?"
- "How has this project evolved?"
- "What are the important changes in this PR?"

Instead of returning raw Git output, GitScope converts repository data into compact, AI-readable context.

---

# Requirements

- Node.js
- Git installed and available in PATH
- A local Git repository with at least one commit
- MCP-compatible client

Supported clients:

- Claude Desktop
- Claude Code
- Other MCP-compatible AI assistants

---

# Installation

Clone the repository:

```bash
git clone <repository-url>

cd gitscope-mcp
```

Install dependencies:

```
npm install
```

Build:

```
npm run build
```

Configure the MCP server inside your MCP client.

---

# Architecture

GitScope follows the Model Context Protocol architecture:

```
AI Assistant
      |
      |
      v
 MCP Client
      |
      |
      v
 GitScope MCP Server
      |
      |
      +--------------------+
      |                    |
      v                    v
 Git Services        Repository Analysis
      |                    |
      v                    v
 Git Commands       Structured Context
```

The MCP server is responsible for:

- Collecting repository information
- Running Git analysis
- Controlling response size
- Returning structured data

The AI assistant handles:

- Reasoning
- Explanation
- Natural language responses

---

# Tools

---

# `get_repository_summary`

Returns a high-level overview of a Git repository.

Provides:

- Repository name
- Current branch
- Total commits
- Working tree status
- Latest commit information
- Detected technology stack

## Technology Stack Detection

GitScope detects project technologies from common manifest files.

Supported examples:

| File | Detection |
| --- | --- |
| package.json | Node.js, TypeScript, JavaScript frameworks |
| composer.json | PHP, Laravel, Drupal |
| requirements.txt | Python |
| pyproject.toml | Python |
| pom.xml | Java |
| build.gradle | Java |
| go.mod | Go |
| Cargo.toml | Rust |

Example output:

```
{
  "repositoryName":"gitscope",

  "techStack": {
    "languages": ["TypeScript"
    ],

    "frameworks": ["Express"
    ],

    "tools": ["Prisma"
    ]
  }
}
```

## Params

```
path (required)
```

---

# `get_repository_health`

Analyzes overall repository quality.

Checks:

- Repository structure
- Git activity
- README presence
- `.gitignore`
- Testing setup
- Working tree state
- Development practices

Returns:

- Health score
- Warnings
- Suggestions

## Params

```
path (required)
```

---

# `get_commit_details`

Returns detailed information about a specific commit.

Provides:

- Commit hash
- Author
- Date
- Commit message
- Changed files
- Insertions
- Deletions
- File statistics

Supports:

- Full commit hashes
- Short commit hashes

## Params

```
path (required)

commitHash (required)
```

---

# `explain_commit`

Provides detailed context about a commit.

Analyzes:

- Commit metadata
- Changed files
- Diff content

Useful for answering:

- What changed?
- Which files were modified?
- What was the scope of this commit?

Large commits are handled using pagination.

## Params

```
path (required)

commitHash (required)

offset (optional)
```

Pagination example:

```
{
  "offset":0,
  "nextOffset":10
}
```

---

# `development_timeline`

Builds a chronological view of repository evolution.

Provides:

- Commit history
- Contributor activity
- Development trends
- Repository growth patterns

Useful for understanding how a project changed over time.

## Params

```
path (required)
```

---

# `code_hotspot_detection`

Identifies unstable and high-maintenance areas of a repository.

Analyzes:

- File churn
- Modification frequency
- Change patterns

Ranks files by risk:

- Low
- Medium
- High

Useful for finding:

- Frequently modified files
- Risky modules
- Refactoring candidates

## Params

```
path (required)
```

---

# `repository_ownership`

Analyzes ownership and contributor distribution.

Supports three scopes.

---

## Repository Level

Input:

```
{
  "path":"/repository"
}
```

Uses Git history instead of full blame scans.

Returns:

- Top contributors
- Commit contribution
- Change distribution

Designed to avoid context explosion.

---

## Directory Level

Input:

```
{
  "path":"/repository",
  "target":"src/services"
}
```

Uses Git blame to analyze ownership inside a directory.

---

## File Level

Input:

```
{
  "path":"/repository",
  "target":"src/auth/service.ts"
}
```

Returns ownership information for a specific file.

## Params

```
path (required)

target (optional)
```

`target` must be relative to repository root.

Examples:

```
src

src/modules/user

src/services/auth.ts
```

---

# `branch_readiness_report`

Checks whether a branch is ready for merge or release.

Analyzes:

- Working tree cleanliness
- Branch synchronization
- Ahead/behind status
- Merge conflicts
- Recent activity

Returns:

- Readiness status
- Checks performed
- Warnings

## Params

```
path (required)

branch (optional)
```

---

# `smart_difference_summary`

Provides an AI-friendly summary of changes between branches or commits.

Instead of returning raw `git diff`, it:

- Parses changed files
- Removes generated files
- Calculates impact score
- Ranks important changes
- Returns context-efficient results

Example ignored files:

```
node_modules
dist
vendor
package-lock.json
```

## Pagination

Large diffs are handled using:

```
offset
```

The server controls page size internally.

Example:

```
{
  "path":"/repo",
  "base":"main",
  "target":"feature/auth",
  "offset":0
}
```

Response:

```
{
  "pagination": {
    "offset":0,
    "nextOffset":10
  }
}
```

## Params

```
path (required)

base (required)

target (optional)

offset (optional)
```

---

# Context Management

GitScope is designed around AI context limitations.

Large repositories and large commits can easily exceed model context windows.

To avoid this:

- Large diffs are paginated
- Ownership returns top contributors only
- Generated files are ignored
- Repository analysis avoids unnecessary raw output
- Results are structured instead of dumping Git output

---

# Future Roadmap

Possible future features:

- Repository explanation generator
- Pull request review assistant
- Release notes generator
- Dependency analysis
- Test impact analysis
- Commit intent detection
- Architecture documentation generation
- AI-powered code review insights

---

# License

MIT