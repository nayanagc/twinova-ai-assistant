# Twinova AI Project Notes

- Keep API provider keys server-side. Never expose secrets through `VITE_` variables.
- Browser user data belongs in the IndexedDB data layer under `src/lib/local-db.ts`.
- Use the local data adapter in `src/integrations/local/client.ts` for existing app query operations.
- Keep app screens compatible with the local-first model: no remote database or account-service assumptions.
- Validate changes with `npm run build` and `npm run lint` before deployment.
