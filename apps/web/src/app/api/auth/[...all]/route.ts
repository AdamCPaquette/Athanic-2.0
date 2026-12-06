import { server } from "../../../../server.ts";

// Sign-up, sign-in, sessions, organisations and invitations are all served by Better Auth.
const handle = (request: Request) => server().auth.handler(request);

export { handle as GET, handle as POST };
