import logo from '../assets/Logo.png'

// The EDRMO SIMS logo (src/assets/Logo.png). Change the file to change the logo everywhere.
// Give it a height with className, for example "h-9". The width follows the picture.
export default function Logo({ className = 'h-9' }: { className?: string }) {
  return <img src={logo} alt="EDRMO SIMS" className={`w-auto shrink-0 object-contain ${className}`} draggable={false} />
}