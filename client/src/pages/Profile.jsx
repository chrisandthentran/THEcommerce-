import useAuth from '../hooks/useAuth.js';

export default function Profile() {
  const { user } = useAuth();
  return (
    <section>
      <h1>Your profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
    </section>
  );
}
