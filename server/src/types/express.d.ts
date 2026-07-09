import { TokenPayload } from '../auth/authUtils';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}
