// Maps Firebase error codes to i18n keys (never show raw Firebase messages).
export function authErrorKey(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'errPhone';
    case 'auth/invalid-verification-code':
    case 'auth/code-expired':
    case 'auth/session-expired':
      return 'errWrongOtp';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'errCreds';
    case 'auth/email-already-in-use':
      return 'errInUse';
    case 'auth/network-request-failed':
      return 'errNetwork';
    case 'auth/too-many-requests':
      return 'errTooMany';
    default:
      return 'errGeneric';
  }
}
