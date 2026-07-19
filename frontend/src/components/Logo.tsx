import Image from 'next/image';
import logo from '@/img/logo.png';

type LogoProps = {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
};

export default function Logo({
  className = '',
  width = 160,
  height = 160,
  priority = false,
}: LogoProps) {
  return (
    <Image
      src={logo}
      alt="Smart Student"
      width={width}
      height={height}
      className={`object-contain ${className}`}
      priority={priority}
    />
  );
}
