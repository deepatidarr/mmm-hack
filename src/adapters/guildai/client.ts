import "server-only";

export function isConfigured(): boolean {
  return Boolean(
    process.env.GUILD_API_KEY_ID &&
      process.env.GUILD_API_KEY_SECRET &&
      process.env.GUILD_WORKSPACE_OWNER &&
      process.env.GUILD_WORKSPACE_NAME
  );
}

export function authHeader(): string {
  const id = process.env.GUILD_API_KEY_ID!;
  const secret = process.env.GUILD_API_KEY_SECRET!;
  return "Basic " + Buffer.from(`${id}:${secret}`).toString("base64");
}

export function sessionsUrl(): string {
  const owner = process.env.GUILD_WORKSPACE_OWNER!;
  const workspace = process.env.GUILD_WORKSPACE_NAME!;
  return `https://app.guild.ai/api/workspaces/${owner}/${workspace}/sessions`;
}
