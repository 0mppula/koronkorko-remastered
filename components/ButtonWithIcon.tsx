import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import React from 'react';
import { IconType } from 'react-icons';
import { ImSpinner8 } from 'react-icons/im';

interface ButtonWithIconProps extends ButtonProps {
	children?: React.ReactNode;
	icon?: IconType | LucideIcon;
	loading?: boolean;
	iconPosition?: 'start' | 'end';
}

export function ButtonWithIcon({
	icon: Icon,
	loading,
	children,
	iconPosition = 'end',
	...props
}: ButtonWithIconProps) {
	const icon = (
		<>
			{loading ? (
				<ImSpinner8
					aria-hidden
					className={cn(
						'h-4 w-4 animate-spin',
						iconPosition === 'end' ? 'ms-1.5' : 'me-1.5'
					)}
				/>
			) : Icon ? (
				<Icon
					aria-hidden
					className={cn('h-4 w-4', iconPosition === 'end' ? 'ms-1.5' : 'me-1.5')}
				/>
			) : (
				<></>
			)}
		</>
	);

	return (
		<Button {...props} disabled={loading || props.disabled}>
			{iconPosition === 'end' ? (
				<>
					{children} {icon}
				</>
			) : (
				<>
					{icon} {children}
				</>
			)}
		</Button>
	);
}
