export default function Avatar({ user, size = 'md', className = '' }) {
  if (!user) return <span className={`avatar avatar-${size} ${className}`} aria-hidden="true">?</span>
  return user.avatar
    ? <img className={`avatar avatar-${size} ${className}`} src={user.avatar} alt="" loading="lazy" />
    : <span className={`avatar avatar-${size} avatar-fallback ${className}`} aria-hidden="true">{user.initials || user.name?.slice(0, 1)}</span>
}
