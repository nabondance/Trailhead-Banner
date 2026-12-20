import { MockAuthProvider } from '@/mockup2/auth';

export default function V2Layout({ children }) {
  return <MockAuthProvider>{children}</MockAuthProvider>;
}
